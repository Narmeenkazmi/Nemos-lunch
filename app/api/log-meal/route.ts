import { getServiceClient } from "@/lib/supabase/service";
import {
  lookupBrandNutrition,
  lookupGenericNutrition,
  parseMealDescription,
  suggestMacroBalance,
} from "@/lib/nutrition/pipeline";
import { jsonError } from "@/lib/api-response";
import { getPakistanTodayString } from "@/lib/date";
import type { FoodEntry, MealType } from "@/lib/types";

const MEALS: MealType[] = ["breakfast", "snack", "lunch", "dinner"];

export async function POST(request: Request) {
  let supabase;
  try {
    supabase = getServiceClient();
  } catch {
    return jsonError("Server is not configured for Supabase.", "CONFIG", 503);
  }

  let body: {
    meal?: string;
    mealType?: string;
    date?: string;
  };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", "BAD_REQUEST", 400);
  }

  const meal = typeof body.meal === "string" ? body.meal.trim() : "";
  const mealType = body.mealType as MealType | undefined;
  const date =
    typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date)
      ? body.date
      : getPakistanTodayString();

  if (!meal) {
    return jsonError("Meal text is required.", "BAD_REQUEST", 400);
  }
  if (!mealType || !MEALS.includes(mealType)) {
    return jsonError("Invalid mealType.", "BAD_REQUEST", 400);
  }

  if (!process.env.GROQ_API_KEY) {
    return jsonError("GROQ API is not configured.", "CONFIG", 503);
  }

  let parsed;
  try {
    parsed = await parseMealDescription(meal);
  } catch (e) {
    const msg = e instanceof Error && e.message === "PARSE_FAILED" ? "PARSE_FAILED" : "LLM_ERROR";
    if (msg === "PARSE_FAILED") {
      return jsonError(
        "We couldn't quite read that recipe! Try being a bit more specific 🍰",
        "PARSE_ERROR",
        422,
      );
    }
    return jsonError("The nutrition assistant hit a snag. Try again.", "LLM_ERROR", 502);
  }

  const entries: FoodEntry[] = [];

  const { data: priorRows } = await supabase
    .from("food_entries")
    .select("calories, protein_g, fat_g, carbs_g, sugar_g")
    .eq("date", date);

  let dayCal = 0;
  let dayP = 0;
  let dayF = 0;
  let dayC = 0;
  for (const r of priorRows ?? []) {
    dayCal += Number(r.calories) || 0;
    dayP += Number(r.protein_g) || 0;
    dayF += Number(r.fat_g) || 0;
    dayC += Number(r.carbs_g) || 0;
  }

  for (const item of parsed) {
    let calories: number;
    let protein_g: number;
    let fat_g: number;
    let carbs_g: number;
    let sugar_g: number;
    let serving_size: string;
    let foodName: string;
    let brand: string | null = item.brand;

    if (item.needsBrandLookup && item.brand) {
      if (!process.env.FIRECRAWL_API_KEY) {
        const facts = await lookupGenericNutrition(item);
        foodName = `${item.name} (estimated)`;
        brand = item.brand;
        calories = facts.calories;
        protein_g = facts.protein_g;
        fat_g = facts.fat_g;
        carbs_g = facts.carbs_g;
        sugar_g = facts.sugar_g;
        serving_size = facts.serving_size;
      } else {
        try {
          const { facts, estimated } = await lookupBrandNutrition(item);
          foodName = estimated ? `${item.name} (estimated)` : item.name;
          calories = facts.calories;
          protein_g = facts.protein_g;
          fat_g = facts.fat_g;
          carbs_g = facts.carbs_g;
          sugar_g = facts.sugar_g;
          serving_size = facts.serving_size;
        } catch {
          const facts = await lookupGenericNutrition(item);
          foodName = `${item.name} (estimated)`;
          calories = facts.calories;
          protein_g = facts.protein_g;
          fat_g = facts.fat_g;
          carbs_g = facts.carbs_g;
          sugar_g = facts.sugar_g;
          serving_size = facts.serving_size;
        }
      }
    } else {
      const facts = await lookupGenericNutrition(item);
      foodName = item.name;
      calories = facts.calories;
      protein_g = facts.protein_g;
      fat_g = facts.fat_g;
      carbs_g = facts.carbs_g;
      sugar_g = facts.sugar_g;
      serving_size = facts.serving_size;
    }

    const row = {
      date,
      meal_type: mealType,
      food_name: foodName,
      brand,
      quantity: item.quantity,
      unit: item.unit,
      serving_size,
      calories,
      protein_g,
      fat_g,
      carbs_g,
      sugar_g,
    };

    const { data: inserted, error: insertError } = await supabase
      .from("food_entries")
      .insert(row)
      .select()
      .single();

    if (insertError) {
      return jsonError("Oops, our bakery had a hiccup! Try again 🧁", "SUPABASE_ERROR", 500);
    }

    entries.push(inserted as FoodEntry);

    dayCal += Number(calories) || 0;
    dayP += Number(protein_g) || 0;
    dayF += Number(fat_g) || 0;
    dayC += Number(carbs_g) || 0;
  }

  let suggestion: string | null = null;
  try {
    suggestion = await suggestMacroBalance(mealType, {
      protein_g: dayP,
      fat_g: dayF,
      carbs_g: dayC,
      calories: dayCal,
    });
  } catch {
    suggestion = null;
  }

  return Response.json({ entries, suggestion });
}

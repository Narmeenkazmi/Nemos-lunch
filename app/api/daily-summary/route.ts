import { getServiceClient } from "@/lib/supabase/service";
import { jsonError } from "@/lib/api-response";
import type { DailySummary } from "@/lib/types";

export async function GET(request: Request) {
  let supabase;
  try {
    supabase = getServiceClient();
  } catch {
    return jsonError("Server is not configured for Supabase.", "CONFIG", 503);
  }

  const url = new URL(request.url);
  const date = url.searchParams.get("date");
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return jsonError("Query ?date=YYYY-MM-DD is required.", "BAD_REQUEST", 400);
  }

  const { data: goalsRow } = await supabase.from("daily_goals").select("*").eq("id", 1).maybeSingle();

  const calorie_goal = goalsRow?.calorie_goal ?? 2000;
  const water_goal = goalsRow?.water_goal ?? 8;

  const { data: foods, error: foodError } = await supabase
    .from("food_entries")
    .select("calories, protein_g, fat_g, carbs_g, sugar_g")
    .eq("date", date);

  if (foodError) {
    return jsonError("Oops, our bakery had a hiccup! Try again 🧁", "SUPABASE_ERROR", 500);
  }

  let total_calories = 0;
  let protein_g = 0;
  let fat_g = 0;
  let carbs_g = 0;
  let sugar_g = 0;
  for (const r of foods ?? []) {
    total_calories += Number(r.calories) || 0;
    protein_g += Number(r.protein_g) || 0;
    fat_g += Number(r.fat_g) || 0;
    carbs_g += Number(r.carbs_g) || 0;
    sugar_g += Number(r.sugar_g) || 0;
  }

  const { data: waterRow } = await supabase
    .from("water_intake")
    .select("glasses_count")
    .eq("date", date)
    .maybeSingle();

  const summary: DailySummary = {
    date,
    total_calories,
    protein_g,
    fat_g,
    carbs_g,
    sugar_g,
    water_glasses: waterRow?.glasses_count ?? 0,
    calorie_goal,
    water_goal,
  };

  return Response.json(summary);
}

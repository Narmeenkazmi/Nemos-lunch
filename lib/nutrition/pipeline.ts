import { createGroq } from "@ai-sdk/groq";
import { generateText } from "ai";
import Firecrawl from "@mendable/firecrawl-js";
import { parseJsonFromLlm } from "@/lib/parse-json";
import type { MealType } from "@/lib/types";

const MODEL = "llama-3.3-70b-versatile";

const PARSE_SYSTEM = `You are a nutrition expert AI. Parse the user's meal description and extract individual food items. 
For each item:
1. Identify the food name and quantity
2. Note if a specific brand was mentioned (e.g. "Jimmy Dean", "Chobani", "Halo Top")
3. Assume standard serving size if no quantity is specified
4. If a brand is mentioned, flag it for a web search lookup

Return ONLY valid JSON in this format:
{
  "items": [
    {
      "name": "Scrambled Eggs",
      "brand": null,
      "quantity": 2,
      "unit": "large eggs",
      "needsBrandLookup": false
    },
    {
      "name": "Sausage Links",
      "brand": "Jimmy Dean",
      "quantity": 2,
      "unit": "links",
      "needsBrandLookup": true
    }
  ]
}`;

export interface ParsedItem {
  name: string;
  brand: string | null;
  quantity: number;
  unit: string;
  needsBrandLookup: boolean;
}

export interface NutritionFacts {
  calories: number;
  protein_g: number;
  fat_g: number;
  carbs_g: number;
  sugar_g: number;
  serving_size: string;
}

function getGroq() {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY is not set");
  return createGroq({ apiKey: key });
}

function getFirecrawl() {
  const key = process.env.FIRECRAWL_API_KEY;
  if (!key) throw new Error("FIRECRAWL_API_KEY is not set");
  return new Firecrawl({ apiKey: key });
}

export async function parseMealDescription(meal: string): Promise<ParsedItem[]> {
  const groq = getGroq();
  const { text } = await generateText({
    model: groq(MODEL),
    system: PARSE_SYSTEM,
    prompt: meal,
  });
  let data: { items: ParsedItem[] };
  try {
    data = parseJsonFromLlm<{ items: ParsedItem[] }>(text);
  } catch {
    throw new Error("PARSE_FAILED");
  }
  if (!data.items || !Array.isArray(data.items) || data.items.length === 0) {
    throw new Error("PARSE_FAILED");
  }
  return data.items;
}

async function extractBrandNutritionFromSearch(
  brand: string,
  foodName: string,
  searchMarkdown: string,
): Promise<NutritionFacts> {
  const groq = getGroq();
  const { text } = await generateText({
    model: groq(MODEL),
    system: `Extract the nutrition facts from the search results for ${brand} ${foodName}.
Return ONLY valid JSON: { "calories": number, "protein_g": number, "fat_g": number, "carbs_g": number, "sugar_g": number, "serving_size": string }`,
    prompt: searchMarkdown.slice(0, 12000),
  });
  return parseJsonFromLlm<NutritionFacts>(text);
}

export async function lookupBrandNutrition(
  item: ParsedItem,
): Promise<{ facts: NutritionFacts; estimated: boolean }> {
  const query = `${item.brand} ${item.name} nutrition facts calories protein fat carbs per serving`;
  let searchText = "";
  try {
    const firecrawl = getFirecrawl();
    const result = await firecrawl.search(query, {
      limit: 3,
      scrapeOptions: { formats: ["markdown"] },
    });
    const web = result.web ?? [];
    searchText = web
      .map((doc) => {
        if (typeof doc !== "object" || !doc) return "";
        if ("markdown" in doc && typeof doc.markdown === "string" && doc.markdown) {
          return doc.markdown;
        }
        const w = doc as { title?: string; description?: string; url?: string };
        const parts = [w.title, w.description, w.url].filter(Boolean);
        return parts.join(" — ");
      })
      .filter(Boolean)
      .join("\n\n");
  } catch {
    searchText = "";
  }

  if (!searchText.trim()) {
    const facts = await lookupGenericNutrition(item);
    return { facts, estimated: true };
  }

  try {
    const facts = await extractBrandNutritionFromSearch(
      item.brand ?? "",
      item.name,
      searchText,
    );
    return { facts, estimated: false };
  } catch {
    const facts = await lookupGenericNutrition(item);
    return { facts, estimated: true };
  }
}

export async function lookupGenericNutrition(item: ParsedItem): Promise<NutritionFacts> {
  const groq = getGroq();
  const q = `${item.quantity} ${item.unit} ${item.name}`;
  const { text } = await generateText({
    model: groq(MODEL),
    system: `You are a nutrition database. Return the nutritional information for the food described using standard USDA-style estimates for the stated quantity. Assume standard serving size when needed.
Return ONLY valid JSON: { "calories": number, "protein_g": number, "fat_g": number, "carbs_g": number, "sugar_g": number, "serving_size": string }`,
    prompt: q,
  });
  return parseJsonFromLlm<NutritionFacts>(text);
}

export async function suggestMacroBalance(
  mealType: MealType,
  dayTotals: { protein_g: number; fat_g: number; carbs_g: number; calories: number },
): Promise<string | null> {
  try {
    const groq = getGroq();
    const { text } = await generateText({
      model: groq(MODEL),
      system:
        "You are a friendly nutrition coach. Give ONE short sentence (max 25 words) suggesting how to balance macros after this meal. End with one food emoji. No quotes.",
      prompt: `Meal type: ${mealType}. Approximate day so far: ${dayTotals.calories} kcal, protein ${dayTotals.protein_g}g, fat ${dayTotals.fat_g}g, carbs ${dayTotals.carbs_g}g.`,
    });
    const s = text.trim();
    return s || null;
  } catch {
    return null;
  }
}

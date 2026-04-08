export type MealType = "breakfast" | "snack" | "lunch" | "dinner";

export interface FoodEntry {
  id: string;
  date: string;
  meal_type: MealType;
  food_name: string;
  brand: string | null;
  quantity: number | null;
  unit: string | null;
  serving_size: string | null;
  calories: number;
  protein_g: number;
  fat_g: number;
  carbs_g: number;
  sugar_g: number;
  created_at: string;
}

export interface DailySummary {
  date: string;
  total_calories: number;
  protein_g: number;
  fat_g: number;
  carbs_g: number;
  sugar_g: number;
  water_glasses: number;
  calorie_goal: number;
  water_goal: number;
}

export interface ApiErrorBody {
  error: string;
  code: string;
}

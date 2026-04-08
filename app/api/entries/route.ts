import { getServiceClient } from "@/lib/supabase/service";
import { jsonError } from "@/lib/api-response";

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

  const { data, error } = await supabase
    .from("food_entries")
    .select("*")
    .eq("date", date)
    .order("created_at", { ascending: true });

  if (error) {
    return jsonError("Oops, our bakery had a hiccup! Try again 🧁", "SUPABASE_ERROR", 500);
  }

  return Response.json({ entries: data ?? [] });
}

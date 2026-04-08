import { getServiceClient } from "@/lib/supabase/service";
import { jsonError } from "@/lib/api-response";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, context: RouteContext) {
  let supabase;
  try {
    supabase = getServiceClient();
  } catch {
    return jsonError("Server is not configured for Supabase.", "CONFIG", 503);
  }

  const { id } = await context.params;
  if (!id) {
    return jsonError("Missing id.", "BAD_REQUEST", 400);
  }

  const { error } = await supabase.from("food_entries").delete().eq("id", id);

  if (error) {
    return jsonError("Oops, our bakery had a hiccup! Try again 🧁", "SUPABASE_ERROR", 500);
  }

  return new Response(null, { status: 204 });
}

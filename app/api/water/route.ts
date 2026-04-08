import { getServiceClient } from "@/lib/supabase/service";
import { jsonError } from "@/lib/api-response";

function validDate(s: string | null): s is string {
  return !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);
}

export async function GET(request: Request) {
  let supabase;
  try {
    supabase = getServiceClient();
  } catch {
    return jsonError("Server is not configured for Supabase.", "CONFIG", 503);
  }

  const url = new URL(request.url);
  const date = url.searchParams.get("date");
  if (!validDate(date)) {
    return jsonError("Query ?date=YYYY-MM-DD is required.", "BAD_REQUEST", 400);
  }

  const { data, error } = await supabase
    .from("water_intake")
    .select("glasses_count, id")
    .eq("date", date)
    .maybeSingle();

  if (error) {
    return jsonError("Oops, our bakery had a hiccup! Try again 🧁", "SUPABASE_ERROR", 500);
  }

  return Response.json({
    date,
    glasses_count: data?.glasses_count ?? 0,
    id: data?.id ?? null,
  });
}

export async function POST(request: Request) {
  let supabase;
  try {
    supabase = getServiceClient();
  } catch {
    return jsonError("Server is not configured for Supabase.", "CONFIG", 503);
  }

  let body: { date?: string; glasses_count?: number };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", "BAD_REQUEST", 400);
  }

  if (!validDate(body.date ?? null)) {
    return jsonError("Field date (YYYY-MM-DD) is required.", "BAD_REQUEST", 400);
  }
  const glasses =
    typeof body.glasses_count === "number" && body.glasses_count >= 0
      ? Math.floor(body.glasses_count)
      : 0;

  const { data, error } = await supabase
    .from("water_intake")
    .upsert(
      {
        date: body.date,
        glasses_count: glasses,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "date" },
    )
    .select()
    .single();

  if (error) {
    return jsonError("Oops, our bakery had a hiccup! Try again 🧁", "SUPABASE_ERROR", 500);
  }

  return Response.json({ water: data });
}

export async function PATCH(request: Request) {
  let supabase;
  try {
    supabase = getServiceClient();
  } catch {
    return jsonError("Server is not configured for Supabase.", "CONFIG", 503);
  }

  let body: { date?: string; delta?: number };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body.", "BAD_REQUEST", 400);
  }

  if (!validDate(body.date ?? null)) {
    return jsonError("Field date (YYYY-MM-DD) is required.", "BAD_REQUEST", 400);
  }

  const { data: existing } = await supabase
    .from("water_intake")
    .select("glasses_count")
    .eq("date", body.date!)
    .maybeSingle();

  const current = existing?.glasses_count ?? 0;
  const delta = typeof body.delta === "number" ? body.delta : 1;
  const next = Math.max(0, current + delta);

  const { data, error } = await supabase
    .from("water_intake")
    .upsert(
      {
        date: body.date,
        glasses_count: next,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "date" },
    )
    .select()
    .single();

  if (error) {
    return jsonError("Oops, our bakery had a hiccup! Try again 🧁", "SUPABASE_ERROR", 500);
  }

  return Response.json({ water: data });
}

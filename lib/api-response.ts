import type { ApiErrorBody } from "@/lib/types";

export function jsonError(error: string, code: string, status: number) {
  const body: ApiErrorBody = { error, code };
  return Response.json(body, { status });
}

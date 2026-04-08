/**
 * Compatibility shim — older code imported `@/lib/supabase/server`.
 * Prefer importing from `@/lib/supabase/service` directly.
 */
export { getServiceClient, getServiceClient as createClient } from "./service";

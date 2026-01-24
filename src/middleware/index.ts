import { createClient } from "@supabase/supabase-js";
import { defineMiddleware } from "astro:middleware";

import type { Database } from "../db/database.types.ts";

/**
 * Inject a request-scoped Supabase client into `context.locals`.
 *
 * We forward the incoming `Authorization` header (if present) so that:
 * - RLS policies apply per-user
 * - `supabase.auth.getUser()` works in API routes
 */
export const onRequest = defineMiddleware((context, next) => {
  const supabaseUrl = import.meta.env.SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.SUPABASE_KEY;

  const authHeader = context.request.headers.get("authorization");

  const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
    global: authHeader ? { headers: { Authorization: authHeader } } : undefined,
  });

  context.locals.supabase = supabase;
  return next();
});

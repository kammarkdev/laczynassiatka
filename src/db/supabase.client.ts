import { createClient } from "@supabase/supabase-js";

import type { Database } from "../db/database.types.ts";
import type { SupabaseClient as SbSupabaseClient } from "@supabase/supabase-js";

// Use PUBLIC_ prefix for client-side access, fallback to non-prefixed for server-side
// For local development, use default local Supabase values
const supabaseUrl =
  import.meta.env.PUBLIC_SUPABASE_URL ||
  import.meta.env.SUPABASE_URL ||
  "http://127.0.0.1:54321";

// Default anon key for local Supabase development
// This is the standard anon key used by Supabase CLI for local development
const supabaseAnonKey =
  import.meta.env.PUBLIC_SUPABASE_KEY ||
  import.meta.env.SUPABASE_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0";

// Create client with fallback values to prevent errors during hydration
export const supabaseClient = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: typeof window !== "undefined",
    autoRefreshToken: typeof window !== "undefined",
  },
});// preferred supabase client type for the app (see .cursor/rules/backend.mdc)
export type SupabaseClient = SbSupabaseClient<Database>;

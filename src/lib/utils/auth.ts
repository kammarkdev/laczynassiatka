import type { Database } from "../../db/database.types.ts";
import type { SupabaseClient } from "../../db/supabase.client.ts";

export async function getAuthenticatedUserId(supabase: SupabaseClient): Promise<string | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error) return null;
  return data.user?.id ?? null;
}

export async function requireUserId(supabase: SupabaseClient): Promise<string> {
  const userId = await getAuthenticatedUserId(supabase);
  if (!userId) throw new Error("unauthorized");
  return userId;
}

export async function isAdmin(supabase: SupabaseClient): Promise<boolean> {
  // `is_admin()` reads auth.uid() from the JWT; client must have Authorization header forwarded.
  const { data, error } = await supabase.rpc("is_admin");
  if (error) return false;
  return data === true;
}

export type { Database };

import type { SupabaseClient } from "../../db/supabase.client.ts";
import type { MeResponseDto } from "../../types.ts";

export async function getMe(supabase: SupabaseClient): Promise<MeResponseDto> {
  const { data: authData, error: authErr } = await supabase.auth.getUser();
  if (authErr || !authData.user) throw new Error("unauthorized");

  const user = authData.user;

  const { data: profile, error: profileErr } = await supabase
    .from("users")
    .select("id, email, created_at, updated_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profileErr) throw profileErr;

  return {
    id: user.id,
    email: user.email ?? "",
    created_at: user.created_at,
    profile: profile
      ? {
          id: profile.id,
          email: profile.email,
          created_at: profile.created_at,
          updated_at: profile.updated_at,
        }
      : null,
  };
}

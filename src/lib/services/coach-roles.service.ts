import type { SupabaseClient } from "../../db/supabase.client.ts";
import type { ListCoachRolesResponseDto } from "../../types.ts";

export async function listCoachRoles(supabase: SupabaseClient): Promise<ListCoachRolesResponseDto> {
  const { data, error } = await supabase.from("coach_roles").select("*").order("role_code", { ascending: true });
  if (error) throw error;
  return { data: (data ?? []).map((r) => ({ role_code: r.role_code, name_pl: r.name_pl })) };
}

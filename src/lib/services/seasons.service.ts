import type { SupabaseClient } from "../../db/supabase.client.ts";
import type { ListSeasonsResponseDto } from "../../types.ts";

export async function listSeasons(supabase: SupabaseClient): Promise<ListSeasonsResponseDto> {
  const [ps, cs, sl] = await Promise.all([
    supabase.from("players_seasons").select("season"),
    supabase.from("coaches_seasons").select("season"),
    supabase.from("seasons_leagues").select("season"),
  ]);

  if (ps.error) throw ps.error;
  if (cs.error) throw cs.error;
  if (sl.error) throw sl.error;

  const seasons = new Set<string>();
  for (const r of ps.data ?? []) seasons.add(r.season);
  for (const r of cs.data ?? []) seasons.add(r.season);
  for (const r of sl.data ?? []) seasons.add(r.season);

  return { data: Array.from(seasons).sort().reverse() };
}

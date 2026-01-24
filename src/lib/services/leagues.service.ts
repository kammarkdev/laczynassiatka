import { z } from "zod";

import type { SupabaseClient } from "../../db/supabase.client.ts";
import type { LeagueClubsInSeasonResponseDto, LeagueWithSeasonsDto, ListLeaguesResponseDto } from "../../types.ts";

export const listLeaguesQuerySchema = z.object({
  country_code: z.string().length(2).optional(),
  season: z
    .string()
    .regex(/^[0-9]{4}\/[0-9]{4}$/)
    .refine((val) => {
      const [y1, y2] = val.split("/").map(Number);
      return y2 === y1 + 1;
    }, "Season must be in format YYYY/YYYY+1")
    .optional(),
});

export type ListLeaguesQuery = z.infer<typeof listLeaguesQuerySchema>;

export async function listLeagues(supabase: SupabaseClient, query: ListLeaguesQuery): Promise<ListLeaguesResponseDto> {
  // Fetch leagues with optional country filter
  let qb = supabase.from("leagues").select("*");
  if (query.country_code) qb = qb.eq("country_code", query.country_code);
  const { data: leagues, error } = await qb.order("name", { ascending: true });
  if (error) throw error;

  // Fetch seasons per league (optionally filtered by season)
  const leagueIds = (leagues ?? []).map((l) => l.id);
  if (leagueIds.length === 0) return { data: [] };

  let sl = supabase.from("seasons_leagues").select("league_id, season").in("league_id", leagueIds);
  if (query.season) sl = sl.eq("season", query.season);
  const { data: seasonsLeagues, error: slErr } = await sl;
  if (slErr) throw slErr;

  const seasonsByLeague = new Map<string, Set<string>>();
  for (const row of seasonsLeagues ?? []) {
    const set = seasonsByLeague.get(row.league_id) ?? new Set<string>();
    set.add(row.season);
    seasonsByLeague.set(row.league_id, set);
  }

  const out: LeagueWithSeasonsDto[] = (leagues ?? [])
    .map((l) => ({
      id: l.id,
      name: l.name,
      country_code: l.country_code,
      seasons: Array.from(seasonsByLeague.get(l.id) ?? []),
    }))
    // if season filter used, remove leagues with no seasons
    .filter((l) => (query.season ? l.seasons.length > 0 : true))
    .map((l) => ({ ...l, seasons: l.seasons.sort().reverse() }));

  return { data: out };
}

export async function getLeagueById(supabase: SupabaseClient, leagueId: string) {
  const { data, error } = await supabase.from("leagues").select("*").eq("id", leagueId).maybeSingle();
  if (error) throw error;
  return data ?? null;
}

export async function getLeagueClubsInSeason(
  supabase: SupabaseClient,
  leagueId: string,
  season: string
): Promise<LeagueClubsInSeasonResponseDto | null> {
  // ensure league exists
  const league = await getLeagueById(supabase, leagueId);
  if (!league) return null;

  const { data, error } = await supabase
    .from("seasons_leagues")
    .select("club_id, season, clubs!inner(id, name, country_code, city, logo_url)")
    .eq("league_id", leagueId)
    .eq("season", season)
    .order("clubs(name)", { ascending: true });
  if (error) throw error;

  return {
    league_id: leagueId,
    season,
    clubs: (data ?? []).map((r) => {
      const row = r as unknown as {
        clubs: { id: string; name: string; country_code: string; city: string | null; logo_url: string | null };
      };
      return {
        club_id: row.clubs.id,
        name: row.clubs.name,
        country_code: row.clubs.country_code,
        city: row.clubs.city,
        logo_url: row.clubs.logo_url,
      };
    }),
  };
}

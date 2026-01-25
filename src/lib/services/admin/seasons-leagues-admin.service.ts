import { z } from "zod";

import type { SupabaseClient } from "../../../db/supabase.client.ts";
import type { AdminCreateSeasonLeagueCommand, AdminSeasonLeagueDto, ListAdminSeasonsLeaguesResponseDto } from "../../../types.ts";

import { seasonFormatSchema, uuidSchema, getRange } from "../../utils/validation.ts";

// validation schemas
export const adminCreateSeasonLeagueCommandSchema = z.object({
  club_id: uuidSchema,
  league_id: uuidSchema,
  season: seasonFormatSchema,
});

export const listAdminSeasonsLeaguesQuerySchema = z.object({
  club_id: uuidSchema.optional(),
  league_id: uuidSchema.optional(),
  season: seasonFormatSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
});

export type ListAdminSeasonsLeaguesQuery = z.infer<typeof listAdminSeasonsLeaguesQuerySchema>;

export async function createSeasonLeague(
  supabase: SupabaseClient,
  command: AdminCreateSeasonLeagueCommand
): Promise<void> {
  // check if club is already in another league for this season
  const { data: existing } = await supabase
    .from("seasons_leagues")
    .select("league_id")
    .eq("club_id", command.club_id)
    .eq("season", command.season)
    .neq("league_id", command.league_id)
    .limit(1)
    .single();

  if (existing) {
    throw new Error("conflict:club_already_in_league");
  }

  const { error } = await supabase.from("seasons_leagues").insert({
    club_id: command.club_id,
    league_id: command.league_id,
    season: command.season,
  });

  if (error) throw error;
}

export async function listSeasonsLeagues(
  supabase: SupabaseClient,
  query: ListAdminSeasonsLeaguesQuery
): Promise<ListAdminSeasonsLeaguesResponseDto> {
  const { from, to } = getRange(query.page, query.page_size);

  let qb = supabase
    .from("seasons_leagues")
    .select("club_id, league_id, season, clubs(name), leagues(name)", { count: "exact" });

  if (query.club_id) qb = qb.eq("club_id", query.club_id);
  if (query.league_id) qb = qb.eq("league_id", query.league_id);
  if (query.season) qb = qb.eq("season", query.season);

  const { data, error, count } = await qb.order("season", { ascending: false }).range(from, to);

  if (error) throw error;

  return {
    data: (data ?? []).map((row) => ({
      club_id: row.club_id,
      club_name: (row.clubs as unknown as { name: string })?.name ?? "Unknown",
      league_id: row.league_id,
      league_name: (row.leagues as unknown as { name: string })?.name ?? "Unknown",
      season: row.season,
    })),
    pagination: {
      page: query.page,
      page_size: query.page_size,
      total: count ?? 0,
    },
  };
}

export async function deleteSeasonLeague(
  supabase: SupabaseClient,
  clubId: string,
  leagueId: string,
  season: string
): Promise<void> {
  const { error } = await supabase
    .from("seasons_leagues")
    .delete()
    .eq("club_id", clubId)
    .eq("league_id", leagueId)
    .eq("season", season);

  if (error) throw error;
}

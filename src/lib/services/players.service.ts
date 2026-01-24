import { z } from "zod";

import type { SupabaseClient } from "../../db/supabase.client.ts";
import type { ListPlayersResponseDto, PlayerDto, PlayerHistoryResponseDto } from "../../types.ts";
import type { PlayerPositionEnum } from "../../types.ts";

import { getRange } from "../utils/validation.ts";

export const listPlayersQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    page_size: z.coerce.number().int().min(1).max(100).default(20),
    country_code: z.string().length(2).optional(),
    position: z.custom<PlayerPositionEnum>().optional(),
    surname: z.string().min(1).max(100).optional(),
    club_id: z.string().uuid().optional(),
    season: z
      .string()
      .regex(/^[0-9]{4}\/[0-9]{4}$/)
      .refine((val) => {
        const [y1, y2] = val.split("/").map(Number);
        return y2 === y1 + 1;
      }, "Invalid season format, expected YYYY/YYYY+1.")
      .optional(),
    sort: z.enum(["surname_asc", "surname_desc", "birthday_desc"]).default("surname_asc"),
  })
  .superRefine((val, ctx) => {
    if (val.club_id && !val.season) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "`season` is required when `club_id` is provided.",
        path: ["season"],
      });
    }
  });

export type ListPlayersQuery = z.infer<typeof listPlayersQuerySchema>;

interface PlayerRowLoose {
  id: string;
  name: string;
  surname: string;
  birthday: string | null;
  height: number | null;
  weight: number | null;
  attack_reach: number | null;
  block_reach: number | null;
  country_code: string;
  position: PlayerPositionEnum;
}

function mapPlayer(row: PlayerRowLoose): PlayerDto {
  return {
    id: row.id,
    name: row.name,
    surname: row.surname,
    birthday: row.birthday,
    height: row.height,
    weight: row.weight,
    attack_reach: row.attack_reach,
    block_reach: row.block_reach,
    country_code: row.country_code,
    position: row.position,
  };
}

export async function listPlayers(supabase: SupabaseClient, query: ListPlayersQuery): Promise<ListPlayersResponseDto> {
  const { from, to } = getRange(query.page, query.page_size);

  const hasClubFilter = Boolean(query.club_id && query.season);

  let qb = supabase
    .from("player")
    .select(hasClubFilter ? "*, players_seasons!inner(club_id, season)" : "*", { count: "exact" });

  if (query.country_code) qb = qb.eq("country_code", query.country_code);
  if (query.position) qb = qb.eq("position", query.position);
  if (query.surname) qb = qb.ilike("surname", `%${query.surname}%`);

  if (hasClubFilter && query.club_id && query.season) {
    qb = qb.eq("players_seasons.club_id", query.club_id);
    qb = qb.eq("players_seasons.season", query.season);
  }

  if (query.sort === "surname_asc") qb = qb.order("surname", { ascending: true });
  if (query.sort === "surname_desc") qb = qb.order("surname", { ascending: false });
  if (query.sort === "birthday_desc") qb = qb.order("birthday", { ascending: false, nullsFirst: false });

  const { data, error, count } = await qb.range(from, to);
  if (error) throw error;

  return {
    data: (data ?? []).map((r) => mapPlayer(r as unknown as PlayerRowLoose)),
    pagination: {
      page: query.page,
      page_size: query.page_size,
      total: count ?? 0,
    },
  };
}

export async function getPlayerById(supabase: SupabaseClient, playerId: string): Promise<PlayerDto | null> {
  const { data, error } = await supabase.from("player").select("*").eq("id", playerId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return mapPlayer(data as unknown as PlayerRowLoose);
}

export async function getPlayerHistory(
  supabase: SupabaseClient,
  playerId: string,
  order: "asc" | "desc" = "desc"
): Promise<PlayerHistoryResponseDto | null> {
  // Verify player exists
  const { data: player, error: playerErr } = await supabase
    .from("player")
    .select("id")
    .eq("id", playerId)
    .maybeSingle();
  if (playerErr) throw playerErr;
  if (!player) return null;

  // Fetch player seasons with club info
  const { data: seasonsData, error: seasonsErr } = await supabase
    .from("players_seasons")
    .select("club_id, season, jersey_number, is_player_changed_the_club, club_in_season, clubs!inner(id, name)")
    .eq("player_id", playerId)
    .order("season", { ascending: order === "asc" })
    .order("club_in_season", { ascending: order === "asc" });

  if (seasonsErr) throw seasonsErr;
  if (!seasonsData || seasonsData.length === 0) return null;

  // For each entry, fetch leagues from seasons_leagues
  const entries = await Promise.all(
    seasonsData.map(async (entry) => {
      const { data: leaguesData, error: leaguesErr } = await supabase
        .from("seasons_leagues")
        .select("league_id, leagues!inner(id, name)")
        .eq("club_id", entry.club_id)
        .eq("season", entry.season);

      if (leaguesErr) throw leaguesErr;

      const leagueIds: string[] = [];
      const leagueNames: string[] = [];

      if (leaguesData) {
        for (const sl of leaguesData) {
          if (sl.leagues && typeof sl.leagues === "object" && "id" in sl.leagues && "name" in sl.leagues) {
            leagueIds.push(sl.leagues.id as string);
            leagueNames.push(sl.leagues.name as string);
          }
        }
      }

      return {
        club_id: entry.club_id,
        club_name: entry.clubs.name,
        season: entry.season,
        jersey_number: entry.jersey_number,
        is_player_changed_the_club: entry.is_player_changed_the_club,
        club_in_season: entry.club_in_season,
        league_ids: leagueIds,
        league_names: leagueNames,
      };
    })
  );

  return {
    player_id: playerId,
    entries,
  };
}

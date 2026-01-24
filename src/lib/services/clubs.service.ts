import { z } from "zod";

import type { SupabaseClient } from "../../db/supabase.client.ts";
import type { ClubDto, ClubRosterResponseDto, ClubSeasonsResponseDto, ListClubsResponseDto } from "../../types.ts";
import type { PlayerPositionEnum } from "../../types.ts";

import { getRange } from "../utils/validation.ts";

export const listClubsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
  country_code: z.string().length(2).optional(),
  league_id: z.string().uuid().optional(),
  season: z
    .string()
    .regex(/^[0-9]{4}\/[0-9]{4}$/)
    .refine((val) => {
      const [y1, y2] = val.split("/").map(Number);
      return y2 === y1 + 1;
    }, "Season must be in format YYYY/YYYY+1")
    .optional(),
  search: z.string().min(1).max(200).optional(),
});

export type ListClubsQuery = z.infer<typeof listClubsQuerySchema>;

interface ClubRowLoose {
  id: string;
  name: string;
  country_code: string;
  city: string | null;
  logo_url: string | null;
  founded_year: number | null;
}

function mapClub(row: ClubRowLoose): ClubDto {
  return {
    id: row.id,
    name: row.name,
    country_code: row.country_code,
    city: row.city,
    logo_url: row.logo_url,
    founded_year: row.founded_year,
  };
}

export async function listClubs(supabase: SupabaseClient, query: ListClubsQuery): Promise<ListClubsResponseDto> {
  const { from, to } = getRange(query.page, query.page_size);

  const hasLeagueFilter = Boolean(query.league_id && query.season);

  let qb = supabase
    .from("clubs")
    .select(hasLeagueFilter ? "*, seasons_leagues!inner(league_id, season)" : "*", { count: "exact" });

  if (query.country_code) qb = qb.eq("country_code", query.country_code);
  if (query.search) qb = qb.ilike("name", `%${query.search}%`);
  if (hasLeagueFilter && query.league_id && query.season) {
    qb = qb.eq("seasons_leagues.league_id", query.league_id);
    qb = qb.eq("seasons_leagues.season", query.season);
  }

  qb = qb.order("name", { ascending: true });

  const { data, error, count } = await qb.range(from, to);
  if (error) throw error;

  return {
    data: (data ?? []).map((r) => mapClub(r as unknown as ClubRowLoose)),
    pagination: { page: query.page, page_size: query.page_size, total: count ?? 0 },
  };
}

export async function getClubById(supabase: SupabaseClient, clubId: string): Promise<ClubDto | null> {
  const { data, error } = await supabase.from("clubs").select("*").eq("id", clubId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return mapClub(data as unknown as ClubRowLoose);
}

export async function getClubSeasons(supabase: SupabaseClient, clubId: string): Promise<ClubSeasonsResponseDto | null> {
  const club = await getClubById(supabase, clubId);
  if (!club) return null;

  const [ps, cs, sl] = await Promise.all([
    supabase.from("players_seasons").select("season").eq("club_id", clubId),
    supabase.from("coaches_seasons").select("season").eq("club_id", clubId),
    supabase.from("seasons_leagues").select("season").eq("club_id", clubId),
  ]);

  if (ps.error) throw ps.error;
  if (cs.error) throw cs.error;
  if (sl.error) throw sl.error;

  const seasons = new Set<string>();
  for (const r of ps.data ?? []) seasons.add(r.season);
  for (const r of cs.data ?? []) seasons.add(r.season);
  for (const r of sl.data ?? []) seasons.add(r.season);

  return { club_id: clubId, seasons: Array.from(seasons).sort().reverse() };
}

export async function getClubRoster(
  supabase: SupabaseClient,
  clubId: string,
  season: string,
  includeStaff: boolean,
  sort: "jersey_number_asc" | "surname_asc"
): Promise<ClubRosterResponseDto | null> {
  const club = await getClubById(supabase, clubId);
  if (!club) return null;

  const playersQ = supabase
    .from("players_seasons")
    .select("player_id, jersey_number, is_player_changed_the_club, club_in_season, player!inner(*)")
    .eq("club_id", clubId)
    .eq("season", season);

  const staffQ = includeStaff
    ? supabase
        .from("coaches_seasons")
        .select("coach_id, club_in_season, role, coach!inner(*), coach_roles!inner(role_code, name_pl)")
        .eq("club_id", clubId)
        .eq("season", season)
        .order("role", { ascending: true })
    : Promise.resolve({ data: [], error: null } as { data: unknown[]; error: null });

  const leagueQ = supabase
    .from("seasons_leagues")
    .select("league_id, leagues!inner(id, name, country_code)")
    .eq("club_id", clubId)
    .eq("season", season)
    .maybeSingle();

  const [playersRes, staffRes, leagueRes] = await Promise.all([playersQ, staffQ, leagueQ]);

  if (playersRes.error) throw playersRes.error;
  if (staffRes.error) throw staffRes.error;
  if (leagueRes.error) throw leagueRes.error;

  interface PlayersRosterRowLoose {
    player_id: string;
    jersey_number: number | null;
    is_player_changed_the_club: boolean;
    club_in_season: number;
    player: {
      name: string;
      surname: string;
      birthday: string | null;
      height: number | null;
      weight: number | null;
      attack_reach: number | null;
      block_reach: number | null;
      country_code: string;
      position: string;
    };
  }

  const players = (playersRes.data ?? []).map((r) => {
    const row = r as unknown as PlayersRosterRowLoose;
    return {
      player_id: row.player_id,
      jersey_number: row.jersey_number,
      is_player_changed_the_club: row.is_player_changed_the_club,
      club_in_season: row.club_in_season,
      name: row.player.name,
      surname: row.player.surname,
      birthday: row.player.birthday,
      height: row.player.height,
      weight: row.player.weight,
      attack_reach: row.player.attack_reach,
      block_reach: row.player.block_reach,
      country_code: row.player.country_code,
      position: row.player.position as unknown as PlayerPositionEnum,
    };
  });

  if (sort === "jersey_number_asc") {
    players.sort((a, b) => (a.jersey_number ?? 999) - (b.jersey_number ?? 999));
  } else {
    players.sort((a, b) => a.surname.localeCompare(b.surname));
  }

  interface StaffRosterRowLoose {
    coach_id: string;
    club_in_season: number;
    coach: { name: string; surname: string; country_code: string; birthday: string | null };
    coach_roles: { role_code: number; name_pl: string };
  }

  const staff = (staffRes.data ?? []).map((r) => {
    const row = r as unknown as StaffRosterRowLoose;
    return {
      coach_id: row.coach_id,
      name: row.coach.name,
      surname: row.coach.surname,
      country_code: row.coach.country_code,
      birthday: row.coach.birthday,
      role: { role_code: row.coach_roles.role_code, name_pl: row.coach_roles.name_pl },
      club_in_season: row.club_in_season,
    };
  });

  const league = leagueRes.data?.leagues
    ? {
        id: leagueRes.data.leagues.id,
        name: leagueRes.data.leagues.name,
        country_code: leagueRes.data.leagues.country_code,
      }
    : null;

  if (players.length === 0) return null;

  return { club_id: clubId, season, league, players, staff };
}

import { apiFetch } from "./client.ts";
import type {
  GetLeagueResponseDto,
  LeagueClubsInSeasonResponseDto,
  ListLeaguesResponseDto,
} from "../../types.ts";

export async function fetchLeagues(season: string): Promise<ListLeaguesResponseDto> {
  return apiFetch<ListLeaguesResponseDto>(`/leagues?season=${encodeURIComponent(season)}`);
}

export async function fetchLeague(leagueId: string): Promise<GetLeagueResponseDto> {
  return apiFetch<GetLeagueResponseDto>(`/leagues/${leagueId}`);
}

export async function fetchLeagueClubs(
  leagueId: string,
  season: string
): Promise<LeagueClubsInSeasonResponseDto> {
  return apiFetch<LeagueClubsInSeasonResponseDto>(
    `/leagues/${leagueId}/clubs?season=${encodeURIComponent(season)}`
  );
}


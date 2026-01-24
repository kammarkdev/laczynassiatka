import { useQuery } from "@tanstack/react-query";
import { fetchLeague, fetchLeagueClubs } from "../api/leagues.ts";
import type {
  GetLeagueResponseDto,
  LeagueClubsInSeasonResponseDto,
} from "../../types.ts";

export function useLeague(leagueId: string) {
  return useQuery<GetLeagueResponseDto>({
    queryKey: ["league", leagueId],
    queryFn: () => fetchLeague(leagueId),
    staleTime: 300000, // 5min
  });
}

export function useLeagueClubs(leagueId: string, season: string) {
  return useQuery<LeagueClubsInSeasonResponseDto>({
    queryKey: ["league-clubs", leagueId, season],
    queryFn: () => fetchLeagueClubs(leagueId, season),
    staleTime: 300000, // 5min
    enabled: !!leagueId && !!season,
  });
}


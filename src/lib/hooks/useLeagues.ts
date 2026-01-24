import { useQuery } from "@tanstack/react-query";
import { fetchLeagues } from "../api/leagues.ts";
import type { ListLeaguesResponseDto } from "../../types.ts";

export function useLeagues(season: string) {
  return useQuery<ListLeaguesResponseDto>({
    queryKey: ["leagues", season],
    queryFn: () => fetchLeagues(season),
    staleTime: 3600000, // 1h
    gcTime: 3600000,
  });
}


import { useQuery } from "@tanstack/react-query";
import { fetchSeasons, fetchCurrentSeason } from "../api/seasons.ts";
import type { ListSeasonsResponseDto } from "../../types.ts";

export function useSeasons() {
  return useQuery<ListSeasonsResponseDto>({
    queryKey: ["seasons"],
    queryFn: fetchSeasons,
    staleTime: 3600000, // 1h
    gcTime: 3600000,
  });
}

export function useCurrentSeason() {
  return useQuery<string>({
    queryKey: ["current-season"],
    queryFn: fetchCurrentSeason,
    staleTime: 3600000, // 1h
    gcTime: 3600000,
  });
}


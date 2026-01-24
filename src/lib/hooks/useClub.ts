import { useQuery } from "@tanstack/react-query";
import { fetchClubSeasons, fetchClubRoster } from "../api/clubs.ts";
import type {
  ClubRosterResponseDto,
  ClubSeasonsResponseDto,
} from "../../types.ts";

export function useClubSeasons(clubId: string) {
  return useQuery<ClubSeasonsResponseDto>({
    queryKey: ["club-seasons", clubId],
    queryFn: () => fetchClubSeasons(clubId),
    staleTime: 300000, // 5min
  });
}

export function useClubRoster(
  clubId: string,
  season: string,
  includeStaff: boolean = true,
  sort: string = "jersey_number_asc"
) {
  return useQuery<ClubRosterResponseDto>({
    queryKey: ["club-roster", clubId, season, includeStaff, sort],
    queryFn: () => fetchClubRoster(clubId, season, includeStaff, sort),
    staleTime: 300000, // 5min
    enabled: !!clubId && !!season,
  });
}


import { apiFetch } from "./client.ts";
import type {
  ClubRosterResponseDto,
  ClubSeasonsResponseDto,
  GetClubResponseDto,
} from "../../types.ts";

export async function fetchClubSeasons(clubId: string): Promise<ClubSeasonsResponseDto> {
  return apiFetch<ClubSeasonsResponseDto>(`/clubs/${clubId}/seasons`);
}

export async function fetchClubRoster(
  clubId: string,
  season: string,
  includeStaff: boolean = true,
  sort: string = "jersey_number_asc"
): Promise<ClubRosterResponseDto> {
  return apiFetch<ClubRosterResponseDto>(
    `/clubs/${clubId}/roster?season=${encodeURIComponent(season)}&include_staff=${includeStaff}&sort=${sort}`
  );
}

export async function fetchClub(clubId: string): Promise<GetClubResponseDto> {
  return apiFetch<GetClubResponseDto>(`/clubs/${clubId}`);
}


import type {
  AdminCreatePlayerCommand,
  AdminUpdatePlayerCommand,
  AdminPlayerDetailDto,
  ListPlayersResponseDto,
  AdminCreateCoachCommand,
  AdminUpdateCoachCommand,
  AdminCoachDetailDto,
  ListCoachesResponseDto,
  AdminCreateClubCommand,
  AdminUpdateClubCommand,
  ClubDto,
  ListClubsResponseDto,
  AdminCreateLeagueCommand,
  AdminUpdateLeagueCommand,
  LeagueRow,
  ListLeaguesResponseDto,
  AdminCreateSeasonLeagueCommand,
  ListAdminSeasonsLeaguesResponseDto,
  ListCoachRolesResponseDto,
} from "../../types";

import { apiClient } from "./client";

const BASE_PATH = "/admin";

// Players
export async function adminGetPlayers(params: {
  page?: number;
  page_size?: number;
}): Promise<ListPlayersResponseDto> {
  const response = await apiClient.get(`${BASE_PATH}/players`, { params });
  return response.data;
}

export async function adminGetPlayer(playerId: string): Promise<AdminPlayerDetailDto> {
  const response = await apiClient.get(`${BASE_PATH}/players/${playerId}`);
  return response.data;
}

export async function adminCreatePlayer(command: AdminCreatePlayerCommand): Promise<{ id: string }> {
  const response = await apiClient.post(`${BASE_PATH}/players`, command);
  return response.data;
}

export async function adminUpdatePlayer(playerId: string, command: AdminUpdatePlayerCommand): Promise<AdminPlayerDetailDto> {
  const response = await apiClient.patch(`${BASE_PATH}/players/${playerId}`, command);
  return response.data;
}

export async function adminDeletePlayer(playerId: string): Promise<void> {
  await apiClient.delete(`${BASE_PATH}/players/${playerId}`);
}

// Coaches
export async function adminGetCoaches(params: {
  page?: number;
  page_size?: number;
}): Promise<ListCoachesResponseDto> {
  const response = await apiClient.get(`${BASE_PATH}/coaches`, { params });
  return response.data;
}

export async function adminGetCoach(coachId: string): Promise<AdminCoachDetailDto> {
  const response = await apiClient.get(`${BASE_PATH}/coaches/${coachId}`);
  return response.data;
}

export async function adminCreateCoach(command: AdminCreateCoachCommand): Promise<{ id: string }> {
  const response = await apiClient.post(`${BASE_PATH}/coaches`, command);
  return response.data;
}

export async function adminUpdateCoach(coachId: string, command: AdminUpdateCoachCommand): Promise<AdminCoachDetailDto> {
  const response = await apiClient.patch(`${BASE_PATH}/coaches/${coachId}`, command);
  return response.data;
}

export async function adminDeleteCoach(coachId: string): Promise<void> {
  await apiClient.delete(`${BASE_PATH}/coaches/${coachId}`);
}

// Clubs
export async function adminGetClubs(params: {
  page?: number;
  page_size?: number;
}): Promise<ListClubsResponseDto> {
  const response = await apiClient.get(`${BASE_PATH}/clubs`, { params });
  return response.data;
}

export async function adminGetClub(clubId: string): Promise<ClubDto> {
  const response = await apiClient.get(`${BASE_PATH}/clubs/${clubId}`);
  return response.data;
}

export async function adminCreateClub(command: AdminCreateClubCommand): Promise<{ id: string }> {
  const response = await apiClient.post(`${BASE_PATH}/clubs`, command);
  return response.data;
}

export async function adminUpdateClub(clubId: string, command: AdminUpdateClubCommand): Promise<ClubDto> {
  const response = await apiClient.patch(`${BASE_PATH}/clubs/${clubId}`, command);
  return response.data;
}

export async function adminDeleteClub(clubId: string): Promise<void> {
  await apiClient.delete(`${BASE_PATH}/clubs/${clubId}`);
}

// Leagues
export async function adminGetLeagues(params?: {
  country_code?: string;
  season?: string;
}): Promise<ListLeaguesResponseDto> {
  const response = await apiClient.get(`${BASE_PATH}/leagues`, { params });
  return response.data;
}

export async function adminGetLeague(leagueId: string): Promise<LeagueRow> {
  const response = await apiClient.get(`${BASE_PATH}/leagues/${leagueId}`);
  return response.data;
}

export async function adminCreateLeague(command: AdminCreateLeagueCommand): Promise<{ id: string }> {
  const response = await apiClient.post(`${BASE_PATH}/leagues`, command);
  return response.data;
}

export async function adminUpdateLeague(leagueId: string, command: AdminUpdateLeagueCommand): Promise<LeagueRow> {
  const response = await apiClient.patch(`${BASE_PATH}/leagues/${leagueId}`, command);
  return response.data;
}

export async function adminDeleteLeague(leagueId: string): Promise<void> {
  await apiClient.delete(`${BASE_PATH}/leagues/${leagueId}`);
}

// Seasons-Leagues
export async function adminGetSeasonsLeagues(params: {
  page?: number;
  page_size?: number;
  club_id?: string;
  league_id?: string;
  season?: string;
}): Promise<ListAdminSeasonsLeaguesResponseDto> {
  const response = await apiClient.get(`${BASE_PATH}/seasons-leagues`, { params });
  return response.data;
}

export async function adminCreateSeasonLeague(command: AdminCreateSeasonLeagueCommand): Promise<void> {
  await apiClient.post(`${BASE_PATH}/seasons-leagues`, command);
}

export async function adminDeleteSeasonLeague(clubId: string, leagueId: string, season: string): Promise<void> {
  await apiClient.delete(`${BASE_PATH}/seasons-leagues/${clubId}/${leagueId}/${season}`);
}

// Helper endpoints
export async function getCoachRoles(): Promise<ListCoachRolesResponseDto> {
  const response = await apiClient.get("/coach-roles");
  return response.data;
}

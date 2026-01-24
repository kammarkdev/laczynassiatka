import { apiFetch } from "./client.ts";
import type {
  GetPlayerResponseDto,
  PlayerHistoryResponseDto,
} from "../../types.ts";

export async function fetchPlayer(playerId: string): Promise<GetPlayerResponseDto> {
  return apiFetch<GetPlayerResponseDto>(`/players/${playerId}`);
}

export async function fetchPlayerHistory(playerId: string): Promise<PlayerHistoryResponseDto> {
  return apiFetch<PlayerHistoryResponseDto>(`/players/${playerId}/history?order=desc`);
}


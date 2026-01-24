import { useQuery } from "@tanstack/react-query";
import { fetchPlayer, fetchPlayerHistory } from "../api/players.ts";
import type {
  GetPlayerResponseDto,
  PlayerHistoryResponseDto,
} from "../../types.ts";

export function usePlayer(playerId: string) {
  return useQuery<GetPlayerResponseDto>({
    queryKey: ["player", playerId],
    queryFn: () => fetchPlayer(playerId),
    staleTime: 300000, // 5min
  });
}

export function usePlayerHistory(playerId: string) {
  return useQuery<PlayerHistoryResponseDto>({
    queryKey: ["player-history", playerId],
    queryFn: () => fetchPlayerHistory(playerId),
    staleTime: 300000, // 5min
    enabled: !!playerId,
  });
}


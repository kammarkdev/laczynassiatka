import { apiFetch } from "../api/client";
import type { CoachDto, CoachHistoryResponseDto } from "../../types";
import { useQuery } from "@tanstack/react-query";

export function useCoach(coachId: string) {
  return useQuery<CoachDto>({
    queryKey: ["coach", coachId],
    queryFn: () => apiFetch<CoachDto>(`/coaches/${coachId}`),
    staleTime: 300000, // 5min
  });
}

export function useCoachHistory(coachId: string, order: "asc" | "desc" = "desc") {
  return useQuery<CoachHistoryResponseDto>({
    queryKey: ["coach-history", coachId, order],
    queryFn: () => apiFetch<CoachHistoryResponseDto>(`/coaches/${coachId}/history?order=${order}`),
    staleTime: 300000, // 5min
    enabled: !!coachId,
  });
}

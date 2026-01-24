import { useQuery } from "@tanstack/react-query";
import { fetchAiLogs, type AiLogsFilters } from "../api/ai-logs.ts";
import type { ListAiLogsResponseDto } from "../../types.ts";

export function useAiLogs(
  filters: AiLogsFilters = {},
  page: number = 1,
  pageSize: number = 20
) {
  return useQuery<ListAiLogsResponseDto>({
    queryKey: ["ai-logs", filters, page, pageSize],
    queryFn: () => fetchAiLogs(filters, page, pageSize),
    staleTime: 30000, // 30s
  });
}


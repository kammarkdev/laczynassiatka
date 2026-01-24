import { apiFetch } from "./client.ts";
import type { ListAiLogsResponseDto } from "../../types.ts";

export interface AiLogsFilters {
  action_type?: string;
  result_status?: string;
  from?: string;
  to?: string;
}

export async function fetchAiLogs(
  filters: AiLogsFilters = {},
  page: number = 1,
  pageSize: number = 20
): Promise<ListAiLogsResponseDto> {
  const params = new URLSearchParams();
  if (filters.action_type) params.append("action_type", filters.action_type);
  if (filters.result_status) params.append("result_status", filters.result_status);
  if (filters.from) params.append("from", filters.from);
  if (filters.to) params.append("to", filters.to);
  params.append("page", page.toString());
  params.append("page_size", pageSize.toString());
  return apiFetch<ListAiLogsResponseDto>(`/admin/ai/logs?${params.toString()}`);
}


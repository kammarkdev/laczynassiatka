import { z } from "zod";

import type { SupabaseClient } from "../../db/supabase.client.ts";
import type { ListAiLogsResponseDto } from "../../types.ts";

import { getRange } from "../utils/validation.ts";

export const listAiLogsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
  action_type: z.enum(["search", "update", "analysis", "error"]).optional(),
  result_status: z.enum(["success", "failure", "partial"]).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

export type ListAiLogsQuery = z.infer<typeof listAiLogsQuerySchema>;

export async function listAiLogs(supabase: SupabaseClient, query: ListAiLogsQuery): Promise<ListAiLogsResponseDto> {
  const { from, to } = getRange(query.page, query.page_size);

  let qb = supabase.from("ai_logs").select("*", { count: "exact" }).order("created_at", { ascending: false });

  if (query.action_type) qb = qb.eq("action_type", query.action_type);
  if (query.result_status) qb = qb.eq("result_status", query.result_status);
  if (query.from) qb = qb.gte("created_at", query.from);
  if (query.to) qb = qb.lte("created_at", query.to);

  const { data, error, count } = await qb.range(from, to);
  if (error) throw error;

  return {
    data: (data ?? []).map((r) => ({
      id: r.id,
      action_type: r.action_type,
      source_url: r.source_url,
      source_type: r.source_type,
      result_status: r.result_status,
      result_data: r.result_data,
      created_at: r.created_at,
      execution_time_ms: r.execution_time_ms,
    })),
    pagination: { page: query.page, page_size: query.page_size, total: count ?? 0 },
  };
}

export async function getAiLogById(supabase: SupabaseClient, logId: string) {
  const { data, error } = await supabase.from("ai_logs").select("*").eq("id", logId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    id: data.id,
    action_type: data.action_type,
    source_url: data.source_url,
    source_type: data.source_type,
    result_status: data.result_status,
    result_data: data.result_data,
    created_at: data.created_at,
    execution_time_ms: data.execution_time_ms,
  };
}

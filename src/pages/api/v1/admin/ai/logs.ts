import type { APIContext } from "astro";

import { listAiLogs, listAiLogsQuerySchema } from "../../../../../lib/services/ai-logs.service.ts";
import { isAdmin, requireUserId } from "../../../../../lib/utils/auth.ts";
import { errorResponse, jsonResponse } from "../../../../../lib/utils/errors.ts";

export const prerender = false;

export async function GET({ url, locals }: APIContext): Promise<Response> {
  try {
    await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const parsed = listAiLogsQuerySchema.safeParse(Object.fromEntries(url.searchParams.entries()));
    if (!parsed.success) {
      return errorResponse("invalid_query", parsed.error.issues[0]?.message ?? "Invalid query.", 400);
    }

    const dto = await listAiLogs(locals.supabase, parsed.data);
    return jsonResponse(dto, 200);
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/admin/ai/logs failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

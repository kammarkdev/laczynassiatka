import type { APIContext } from "astro";
import { z } from "zod";

import { getAiLogById } from "../../../../../../lib/services/ai-logs.service.ts";
import { isAdmin, requireUserId } from "../../../../../../lib/utils/auth.ts";
import { errorResponse, jsonResponse } from "../../../../../../lib/utils/errors.ts";

export const prerender = false;

export async function GET({ params, locals }: APIContext): Promise<Response> {
  const logId = z.string().uuid().safeParse(params.log_id);
  if (!logId.success) return errorResponse("invalid_query", "Invalid log_id format.", 400);

  try {
    await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const dto = await getAiLogById(locals.supabase, logId.data);
    if (!dto) return errorResponse("not_found", "AI log not found.", 404);
    return jsonResponse(dto, 200);
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/admin/ai/logs/{log_id} failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

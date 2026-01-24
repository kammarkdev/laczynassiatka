import type { APIContext } from "astro";

import { listMySubmissions, listMySubmissionsQuerySchema } from "../../../../lib/services/submissions.service.ts";
import { requireUserId } from "../../../../lib/utils/auth.ts";
import { errorResponse, jsonResponse } from "../../../../lib/utils/errors.ts";

export const prerender = false;

export async function GET({ url, locals }: APIContext): Promise<Response> {
  try {
    console.log('[API /me/submissions] Starting request');
    console.log('[API /me/submissions] locals.supabase:', !!locals.supabase);
    
    const userId = await requireUserId(locals.supabase);
    console.log('[API /me/submissions] userId:', userId);

    const parsed = listMySubmissionsQuerySchema.safeParse(Object.fromEntries(url.searchParams.entries()));
    if (!parsed.success) {
      return errorResponse("invalid_query", parsed.error.issues[0]?.message ?? "Invalid query.", 400);
    }
    console.log('[API /me/submissions] Query params:', parsed.data);

    const dto = await listMySubmissions(locals.supabase, userId, parsed.data);
    console.log('[API /me/submissions] Success, returning', dto.submissions?.length, 'submissions');
    return jsonResponse(dto, 200);
  } catch (err) {
    console.error('[API /me/submissions] Error:', err);
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/me/submissions failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

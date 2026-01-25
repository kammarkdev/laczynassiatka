import type { APIContext } from "astro";

import { listMySubmissions, listMySubmissionsQuerySchema } from "../../../../lib/services/submissions.service.ts";
import { requireUserId } from "../../../../lib/utils/auth.ts";
import { errorResponse, jsonResponse } from "../../../../lib/utils/errors.ts";

export const prerender = false;

export async function GET({ url, locals }: APIContext): Promise<Response> {
  try {
    const userId = await requireUserId(locals.supabase);

    const parsed = listMySubmissionsQuerySchema.safeParse(Object.fromEntries(url.searchParams.entries()));
    if (!parsed.success) {
      return errorResponse("invalid_query", parsed.error.issues[0]?.message ?? "Invalid query.", 400);
    }

    const dto = await listMySubmissions(locals.supabase, userId, parsed.data);
    return jsonResponse(dto, 200);
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/me/submissions failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

import type { APIContext } from "astro";

import { listCoaches, listCoachesQuerySchema } from "../../../lib/services/coaches.service.ts";
import { errorResponse, jsonResponse } from "../../../lib/utils/errors.ts";

export const prerender = false;

export async function GET({ url, locals }: APIContext): Promise<Response> {
  const parsed = listCoachesQuerySchema.safeParse(Object.fromEntries(url.searchParams.entries()));
  if (!parsed.success) {
    return errorResponse("invalid_query", parsed.error.issues[0]?.message ?? "Invalid query.", 400);
  }

  try {
    const dto = await listCoaches(locals.supabase, parsed.data);
    return jsonResponse(dto, 200);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/coaches failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

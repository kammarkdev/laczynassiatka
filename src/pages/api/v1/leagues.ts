import type { APIContext } from "astro";

import { listLeagues, listLeaguesQuerySchema } from "../../../lib/services/leagues.service.ts";
import { errorResponse, jsonResponse } from "../../../lib/utils/errors.ts";

export const prerender = false;

export async function GET({ url, locals }: APIContext): Promise<Response> {
  const parsed = listLeaguesQuerySchema.safeParse(Object.fromEntries(url.searchParams.entries()));
  if (!parsed.success) {
    return errorResponse("invalid_query", parsed.error.issues[0]?.message ?? "Invalid query.", 400);
  }

  try {
    const dto = await listLeagues(locals.supabase, parsed.data);
    return jsonResponse(dto, 200);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/leagues failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

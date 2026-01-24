import type { APIContext } from "astro";
import { z } from "zod";

import { getLeagueById } from "../../../../lib/services/leagues.service.ts";
import { errorResponse, jsonResponse } from "../../../../lib/utils/errors.ts";

export const prerender = false;

export async function GET({ params, locals }: APIContext): Promise<Response> {
  const parsedId = z.string().uuid().safeParse(params.league_id);
  if (!parsedId.success) return errorResponse("invalid_query", "Invalid league_id format.", 400);

  try {
    const league = await getLeagueById(locals.supabase, parsedId.data);
    if (!league) return errorResponse("not_found", "League not found.", 404);
    return jsonResponse(league, 200);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/leagues/{league_id} failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

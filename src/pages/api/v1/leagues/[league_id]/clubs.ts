import type { APIContext } from "astro";
import { z } from "zod";

import { getLeagueClubsInSeason } from "../../../../../lib/services/leagues.service.ts";
import { seasonFormatSchema } from "../../../../../lib/utils/validation.ts";
import { errorResponse, jsonResponse } from "../../../../../lib/utils/errors.ts";

export const prerender = false;

export async function GET({ params, url, locals }: APIContext): Promise<Response> {
  const leagueId = z.string().uuid().safeParse(params.league_id);
  if (!leagueId.success) return errorResponse("invalid_query", "Invalid league_id format.", 400);

  const season = seasonFormatSchema.safeParse(url.searchParams.get("season"));
  if (!season.success) return errorResponse("invalid_query", "Invalid season format, expected YYYY/YYYY+1.", 400);

  try {
    const dto = await getLeagueClubsInSeason(locals.supabase, leagueId.data, season.data);
    if (!dto) return errorResponse("not_found", "League not found.", 404);
    return jsonResponse(dto, 200);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/leagues/{league_id}/clubs failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

import type { APIContext } from "astro";
import { z } from "zod";

import { getClubSeasons } from "../../../../../lib/services/clubs.service.ts";
import { errorResponse, jsonResponse } from "../../../../../lib/utils/errors.ts";

export const prerender = false;

export async function GET({ params, locals }: APIContext): Promise<Response> {
  const clubId = z.string().uuid().safeParse(params.club_id);
  if (!clubId.success) return errorResponse("invalid_query", "Invalid club_id format.", 400);

  try {
    const dto = await getClubSeasons(locals.supabase, clubId.data);
    if (!dto) return errorResponse("not_found", "Club not found.", 404);
    return jsonResponse(dto, 200);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/clubs/{club_id}/seasons failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

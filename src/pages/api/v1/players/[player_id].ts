import type { APIContext } from "astro";
import { z } from "zod";

import { getPlayerById } from "../../../../lib/services/players.service.ts";
import { errorResponse, jsonResponse } from "../../../../lib/utils/errors.ts";

export const prerender = false;

export async function GET({ params, locals }: APIContext): Promise<Response> {
  const parsedId = z.string().uuid().safeParse(params.player_id);
  if (!parsedId.success) {
    return errorResponse("invalid_query", "Invalid player_id format.", 400);
  }

  try {
    const dto = await getPlayerById(locals.supabase, parsedId.data);
    if (!dto) return errorResponse("not_found", "Player not found.", 404);
    return jsonResponse(dto, 200);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/players/{player_id} failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

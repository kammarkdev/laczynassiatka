import type { APIContext } from "astro";
import { z } from "zod";

import { getPlayerHistory } from "../../../../../lib/services/players.service.ts";
import { errorResponse, jsonResponse } from "../../../../../lib/utils/errors.ts";

export const prerender = false;

export async function GET({ params, url, locals }: APIContext): Promise<Response> {
  const parsedId = z.string().uuid().safeParse(params.player_id);
  if (!parsedId.success) {
    return errorResponse("invalid_query", "Invalid player_id format.", 400);
  }

  const order = z.enum(["asc", "desc"]).optional().default("desc").safeParse(url.searchParams.get("order"));
  if (!order.success) {
    return errorResponse("invalid_query", "Invalid order value, expected 'asc' or 'desc'.", 400);
  }

  try {
    const dto = await getPlayerHistory(locals.supabase, parsedId.data, order.data);
    if (!dto) {
      return errorResponse("not_found", "Player history not found.", 404);
    }
    return jsonResponse(dto, 200);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/players/{player_id}/history failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

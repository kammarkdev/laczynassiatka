import type { APIContext } from "astro";

import { errorResponse, jsonResponse } from "../../../lib/utils/errors.ts";
import { listPlayers, listPlayersQuerySchema } from "../../../lib/services/players.service.ts";

export const prerender = false;

export async function GET({ url, locals }: APIContext): Promise<Response> {
  const parsed = listPlayersQuerySchema.safeParse(Object.fromEntries(url.searchParams.entries()));
  if (!parsed.success) {
    return errorResponse("invalid_query", parsed.error.issues[0]?.message ?? "Invalid query.", 400);
  }

  try {
    const dto = await listPlayers(locals.supabase, parsed.data);
    return jsonResponse(dto, 200);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/players failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

import type { APIContext } from "astro";
import { z } from "zod";

import { removeFavoriteClub } from "../../../../../lib/services/favorite-clubs.service.ts";
import { requireUserId } from "../../../../../lib/utils/auth.ts";
import { errorResponse } from "../../../../../lib/utils/errors.ts";

export const prerender = false;

export async function DELETE({ params, locals }: APIContext): Promise<Response> {
  const clubId = z.string().uuid().safeParse(params.club_id);
  if (!clubId.success) return errorResponse("invalid_query", "Invalid club_id format.", 400);

  try {
    const userId = await requireUserId(locals.supabase);
    const removed = await removeFavoriteClub(locals.supabase, userId, clubId.data);
    if (!removed) return errorResponse("not_found", "Favorite not found for user.", 404);
    return new Response(null, { status: 204 });
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("DELETE /api/v1/me/favorite-clubs/{club_id} failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

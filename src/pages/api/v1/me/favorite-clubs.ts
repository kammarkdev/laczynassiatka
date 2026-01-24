import type { APIContext } from "astro";
import { z } from "zod";

import { addFavoriteClub, listMyFavoriteClubs } from "../../../../lib/services/favorite-clubs.service.ts";
import { requireUserId } from "../../../../lib/utils/auth.ts";
import { errorResponse, jsonResponse } from "../../../../lib/utils/errors.ts";

export const prerender = false;

export async function GET({ locals }: APIContext): Promise<Response> {
  try {
    const userId = await requireUserId(locals.supabase);
    const dto = await listMyFavoriteClubs(locals.supabase, userId);
    return jsonResponse(dto, 200);
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/me/favorite-clubs failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

export async function POST({ request, locals }: APIContext): Promise<Response> {
  try {
    const userId = await requireUserId(locals.supabase);
    const body = await request.json().catch(() => null);
    const parsed = z.object({ club_id: z.string().uuid() }).safeParse(body);
    if (!parsed.success) return errorResponse("invalid_body", "Invalid request body.", 400);

    try {
      const dto = await addFavoriteClub(locals.supabase, userId, parsed.data.club_id);
      return jsonResponse(dto, 201);
    } catch (e) {
      if (e instanceof Error && e.message === "club_not_found") {
        return errorResponse("not_found", "Club not found.", 404);
      }
      if (e instanceof Error && e.message === "already_favorited") {
        return errorResponse("invalid_body", "Club already favorited.", 409);
      }
      throw e;
    }
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("POST /api/v1/me/favorite-clubs failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

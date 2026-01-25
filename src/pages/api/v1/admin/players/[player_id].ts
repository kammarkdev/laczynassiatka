import type { APIContext } from "astro";

import { isAdmin, requireUserId } from "../../../../../lib/utils/auth.ts";
import { errorResponse, jsonResponse } from "../../../../../lib/utils/errors.ts";
import {
  getPlayerDetailWithSeasons,
  updatePlayer,
  deletePlayer,
  adminUpdatePlayerCommandSchema,
} from "../../../../../lib/services/admin/players-admin.service.ts";
import { uuidSchema } from "../../../../../lib/utils/validation.ts";

export const prerender = false;

export async function GET({ params, locals }: APIContext): Promise<Response> {
  try {
    await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const playerIdParsed = uuidSchema.safeParse(params.player_id);
    if (!playerIdParsed.success) {
      return errorResponse("invalid_param", "Invalid player_id.", 400);
    }

    const dto = await getPlayerDetailWithSeasons(locals.supabase, playerIdParsed.data);
    if (!dto) return errorResponse("not_found", "Player not found.", 404);

    return jsonResponse(dto, 200);
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/admin/players/[id] failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

export async function PATCH({ params, request, locals }: APIContext): Promise<Response> {
  try {
    await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const playerIdParsed = uuidSchema.safeParse(params.player_id);
    if (!playerIdParsed.success) {
      return errorResponse("invalid_param", "Invalid player_id.", 400);
    }

    const body = await request.json();
    const parsed = adminUpdatePlayerCommandSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("validation_error", parsed.error.issues[0]?.message ?? "Invalid data.", 400);
    }

    const dto = await updatePlayer(locals.supabase, playerIdParsed.data, parsed.data);
    return jsonResponse(dto, 200);
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "unauthorized") {
        return errorResponse("unauthorized", "Missing/invalid token.", 401);
      }
      if (err.message === "player_not_found") {
        return errorResponse("not_found", "Player not found.", 404);
      }
    }
    // eslint-disable-next-line no-console
    console.error("PATCH /api/v1/admin/players/[id] failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

export async function DELETE({ params, locals }: APIContext): Promise<Response> {
  try {
    await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const playerIdParsed = uuidSchema.safeParse(params.player_id);
    if (!playerIdParsed.success) {
      return errorResponse("invalid_param", "Invalid player_id.", 400);
    }

    await deletePlayer(locals.supabase, playerIdParsed.data);
    return new Response(null, { status: 204 });
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("DELETE /api/v1/admin/players/[id] failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

import type { APIContext } from "astro";

import { isAdmin, requireUserId } from "../../../../../lib/utils/auth.ts";
import { errorResponse, jsonResponse } from "../../../../../lib/utils/errors.ts";
import {
  updateLeague,
  deleteLeague,
  adminUpdateLeagueCommandSchema,
} from "../../../../../lib/services/admin/leagues-admin.service.ts";
import { getLeagueById } from "../../../../../lib/services/leagues.service.ts";
import { uuidSchema } from "../../../../../lib/utils/validation.ts";

export const prerender = false;

export async function GET({ params, locals }: APIContext): Promise<Response> {
  try {
    await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const leagueIdParsed = uuidSchema.safeParse(params.league_id);
    if (!leagueIdParsed.success) {
      return errorResponse("invalid_param", "Invalid league_id.", 400);
    }

    const dto = await getLeagueById(locals.supabase, leagueIdParsed.data);
    if (!dto) return errorResponse("not_found", "League not found.", 404);

    return jsonResponse(dto, 200);
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/admin/leagues/[id] failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

export async function PATCH({ params, request, locals }: APIContext): Promise<Response> {
  try {
    await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const leagueIdParsed = uuidSchema.safeParse(params.league_id);
    if (!leagueIdParsed.success) {
      return errorResponse("invalid_param", "Invalid league_id.", 400);
    }

    const body = await request.json();
    const parsed = adminUpdateLeagueCommandSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("validation_error", parsed.error.issues[0]?.message ?? "Invalid data.", 400);
    }

    const dto = await updateLeague(locals.supabase, leagueIdParsed.data, parsed.data);
    return jsonResponse(dto, 200);
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("PATCH /api/v1/admin/leagues/[id] failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

export async function DELETE({ params, locals }: APIContext): Promise<Response> {
  try {
    await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const leagueIdParsed = uuidSchema.safeParse(params.league_id);
    if (!leagueIdParsed.success) {
      return errorResponse("invalid_param", "Invalid league_id.", 400);
    }

    await deleteLeague(locals.supabase, leagueIdParsed.data);
    return new Response(null, { status: 204 });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "unauthorized") {
        return errorResponse("unauthorized", "Missing/invalid token.", 401);
      }
      if (err.message.startsWith("constraint_violation")) {
        return errorResponse("constraint_violation", "Cannot delete league with existing relationships.", 400);
      }
    }
    // eslint-disable-next-line no-console
    console.error("DELETE /api/v1/admin/leagues/[id] failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

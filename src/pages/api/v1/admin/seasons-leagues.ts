import type { APIContext } from "astro";

import { isAdmin, requireUserId } from "../../../../lib/utils/auth.ts";
import { errorResponse, jsonResponse } from "../../../../lib/utils/errors.ts";
import {
  createSeasonLeague,
  listSeasonsLeagues,
  adminCreateSeasonLeagueCommandSchema,
  listAdminSeasonsLeaguesQuerySchema,
} from "../../../../lib/services/admin/seasons-leagues-admin.service.ts";

export const prerender = false;

export async function GET({ url, locals }: APIContext): Promise<Response> {
  try {
    await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const parsed = listAdminSeasonsLeaguesQuerySchema.safeParse(Object.fromEntries(url.searchParams.entries()));
    if (!parsed.success) {
      return errorResponse("invalid_query", parsed.error.issues[0]?.message ?? "Invalid query.", 400);
    }

    const dto = await listSeasonsLeagues(locals.supabase, parsed.data);
    return jsonResponse(dto, 200);
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/admin/seasons-leagues failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

export async function POST({ request, locals }: APIContext): Promise<Response> {
  try {
    await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const body = await request.json();
    const parsed = adminCreateSeasonLeagueCommandSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("validation_error", parsed.error.issues[0]?.message ?? "Invalid data.", 400);
    }

    await createSeasonLeague(locals.supabase, parsed.data);
    return new Response(null, { status: 201 });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "unauthorized") {
        return errorResponse("unauthorized", "Missing/invalid token.", 401);
      }
      if (err.message.startsWith("conflict")) {
        return errorResponse("conflict", "Club is already in another league for this season.", 409);
      }
    }
    // eslint-disable-next-line no-console
    console.error("POST /api/v1/admin/seasons-leagues failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

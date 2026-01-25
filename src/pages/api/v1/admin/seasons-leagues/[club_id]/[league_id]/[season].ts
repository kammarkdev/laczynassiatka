import type { APIContext } from "astro";

import { isAdmin, requireUserId } from "../../../../../../lib/utils/auth.ts";
import { errorResponse } from "../../../../../../lib/utils/errors.ts";
import { deleteSeasonLeague } from "../../../../../../lib/services/admin/seasons-leagues-admin.service.ts";
import { uuidSchema, seasonFormatSchema } from "../../../../../../lib/utils/validation.ts";

export const prerender = false;

export async function DELETE({ params, locals }: APIContext): Promise<Response> {
  try {
    await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const clubIdParsed = uuidSchema.safeParse(params.club_id);
    if (!clubIdParsed.success) {
      return errorResponse("invalid_param", "Invalid club_id.", 400);
    }

    const leagueIdParsed = uuidSchema.safeParse(params.league_id);
    if (!leagueIdParsed.success) {
      return errorResponse("invalid_param", "Invalid league_id.", 400);
    }

    const seasonParsed = seasonFormatSchema.safeParse(params.season);
    if (!seasonParsed.success) {
      return errorResponse("invalid_param", "Invalid season format.", 400);
    }

    await deleteSeasonLeague(locals.supabase, clubIdParsed.data, leagueIdParsed.data, seasonParsed.data);
    return new Response(null, { status: 204 });
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("DELETE /api/v1/admin/seasons-leagues/[club_id]/[league_id]/[season] failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

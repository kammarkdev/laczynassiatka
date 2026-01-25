import type { APIContext } from "astro";

import { isAdmin, requireUserId } from "../../../../../lib/utils/auth.ts";
import { errorResponse, jsonResponse } from "../../../../../lib/utils/errors.ts";
import {
  getCoachDetailWithSeasons,
  updateCoach,
  deleteCoach,
  adminUpdateCoachCommandSchema,
} from "../../../../../lib/services/admin/coaches-admin.service.ts";
import { uuidSchema } from "../../../../../lib/utils/validation.ts";

export const prerender = false;

export async function GET({ params, locals }: APIContext): Promise<Response> {
  try {
    await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const coachIdParsed = uuidSchema.safeParse(params.coach_id);
    if (!coachIdParsed.success) {
      return errorResponse("invalid_param", "Invalid coach_id.", 400);
    }

    const dto = await getCoachDetailWithSeasons(locals.supabase, coachIdParsed.data);
    if (!dto) return errorResponse("not_found", "Coach not found.", 404);

    return jsonResponse(dto, 200);
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/admin/coaches/[id] failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

export async function PATCH({ params, request, locals }: APIContext): Promise<Response> {
  try {
    await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const coachIdParsed = uuidSchema.safeParse(params.coach_id);
    if (!coachIdParsed.success) {
      return errorResponse("invalid_param", "Invalid coach_id.", 400);
    }

    const body = await request.json();
    const parsed = adminUpdateCoachCommandSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("validation_error", parsed.error.issues[0]?.message ?? "Invalid data.", 400);
    }

    const dto = await updateCoach(locals.supabase, coachIdParsed.data, parsed.data);
    return jsonResponse(dto, 200);
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "unauthorized") {
        return errorResponse("unauthorized", "Missing/invalid token.", 401);
      }
      if (err.message === "coach_not_found") {
        return errorResponse("not_found", "Coach not found.", 404);
      }
    }
    // eslint-disable-next-line no-console
    console.error("PATCH /api/v1/admin/coaches/[id] failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

export async function DELETE({ params, locals }: APIContext): Promise<Response> {
  try {
    await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const coachIdParsed = uuidSchema.safeParse(params.coach_id);
    if (!coachIdParsed.success) {
      return errorResponse("invalid_param", "Invalid coach_id.", 400);
    }

    await deleteCoach(locals.supabase, coachIdParsed.data);
    return new Response(null, { status: 204 });
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("DELETE /api/v1/admin/coaches/[id] failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

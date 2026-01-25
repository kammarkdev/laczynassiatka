import type { APIContext } from "astro";

import { isAdmin, requireUserId } from "../../../../lib/utils/auth.ts";
import { errorResponse, jsonResponse } from "../../../../lib/utils/errors.ts";
import {
  createCoach,
  adminCreateCoachCommandSchema,
} from "../../../../lib/services/admin/coaches-admin.service.ts";
import { listCoaches } from "../../../../lib/services/coaches.service.ts";
import { paginationSchema } from "../../../../lib/utils/validation.ts";

export const prerender = false;

export async function GET({ url, locals }: APIContext): Promise<Response> {
  try {
    await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const parsed = paginationSchema.safeParse(Object.fromEntries(url.searchParams.entries()));
    if (!parsed.success) {
      return errorResponse("invalid_query", parsed.error.issues[0]?.message ?? "Invalid query.", 400);
    }

    const dto = await listCoaches(locals.supabase, parsed.data);
    return jsonResponse(dto, 200);
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/admin/coaches failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

export async function POST({ request, locals }: APIContext): Promise<Response> {
  try {
    await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const body = await request.json();
    const parsed = adminCreateCoachCommandSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("validation_error", parsed.error.issues[0]?.message ?? "Invalid data.", 400);
    }

    const result = await createCoach(locals.supabase, parsed.data);
    return jsonResponse(result, 201);
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("POST /api/v1/admin/coaches failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

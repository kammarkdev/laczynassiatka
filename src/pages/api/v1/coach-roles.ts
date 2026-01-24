import type { APIContext } from "astro";

import { listCoachRoles } from "../../../lib/services/coach-roles.service.ts";
import { errorResponse, jsonResponse } from "../../../lib/utils/errors.ts";

export const prerender = false;

export async function GET({ locals }: APIContext): Promise<Response> {
  try {
    const dto = await listCoachRoles(locals.supabase);
    return jsonResponse(dto, 200, { "cache-control": "public, max-age=3600" });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/coach-roles failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

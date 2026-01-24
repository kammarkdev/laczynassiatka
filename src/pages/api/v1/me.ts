import type { APIContext } from "astro";

import { getMe } from "../../../lib/services/users.service.ts";
import { errorResponse, jsonResponse } from "../../../lib/utils/errors.ts";

export const prerender = false;

export async function GET({ locals }: APIContext): Promise<Response> {
  try {
    const dto = await getMe(locals.supabase);
    return jsonResponse(dto, 200);
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/me failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

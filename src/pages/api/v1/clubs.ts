import type { APIContext } from "astro";

import { listClubs, listClubsQuerySchema } from "../../../lib/services/clubs.service.ts";
import { errorResponse, jsonResponse } from "../../../lib/utils/errors.ts";

export const prerender = false;

export async function GET({ url, locals }: APIContext): Promise<Response> {
  const parsed = listClubsQuerySchema.safeParse(Object.fromEntries(url.searchParams.entries()));
  if (!parsed.success) {
    return errorResponse("invalid_query", parsed.error.issues[0]?.message ?? "Invalid query.", 400);
  }

  try {
    const dto = await listClubs(locals.supabase, parsed.data);
    return jsonResponse(dto, 200);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/clubs failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

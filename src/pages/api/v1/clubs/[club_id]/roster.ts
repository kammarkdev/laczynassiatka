import type { APIContext } from "astro";
import { z } from "zod";

import { getClubRoster } from "../../../../../lib/services/clubs.service.ts";
import { seasonFormatSchema } from "../../../../../lib/utils/validation.ts";
import { errorResponse, jsonResponse } from "../../../../../lib/utils/errors.ts";

export const prerender = false;

export async function GET({ params, url, locals }: APIContext): Promise<Response> {
  const clubId = z.string().uuid().safeParse(params.club_id);
  if (!clubId.success) return errorResponse("invalid_query", "Invalid club_id format.", 400);

  const season = seasonFormatSchema.safeParse(url.searchParams.get("season"));
  if (!season.success) return errorResponse("invalid_query", "Missing/invalid season, expected YYYY/YYYY+1.", 400);

  const includeStaff = z.coerce.boolean().safeParse(url.searchParams.get("include_staff") ?? "true");
  if (!includeStaff.success) return errorResponse("invalid_query", "Invalid include_staff value.", 400);

  const sort = z
    .enum(["jersey_number_asc", "surname_asc"])
    .default("jersey_number_asc")
    .safeParse(url.searchParams.get("sort") ?? "jersey_number_asc");
  if (!sort.success) return errorResponse("invalid_query", "Invalid sort value.", 400);

  try {
    const dto = await getClubRoster(locals.supabase, clubId.data, season.data, includeStaff.data, sort.data);
    if (!dto) return errorResponse("not_found", "No roster for given season.", 404);
    return jsonResponse(dto, 200);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("GET /api/v1/clubs/{club_id}/roster failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

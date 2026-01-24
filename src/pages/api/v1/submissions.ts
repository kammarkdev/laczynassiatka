import type { APIContext } from "astro";

import { createSubmission, createSubmissionBodySchema } from "../../../lib/services/submissions.service.ts";
import { requireUserId } from "../../../lib/utils/auth.ts";
import { errorResponse, jsonResponse } from "../../../lib/utils/errors.ts";

export const prerender = false;

export async function POST({ request, locals }: APIContext): Promise<Response> {
  try {
    const userId = await requireUserId(locals.supabase);

    const body = await request.json().catch(() => null);
    const parsed = createSubmissionBodySchema.safeParse(body);
    if (!parsed.success) {
      // keep error code aligned with spec for submission validation failures
      return errorResponse("invalid_submission", parsed.error.issues[0]?.message ?? "Invalid submission.", 400);
    }

    const dto = await createSubmission(locals.supabase, userId, parsed.data);
    return jsonResponse(dto, 201);
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    // eslint-disable-next-line no-console
    console.error("POST /api/v1/submissions failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

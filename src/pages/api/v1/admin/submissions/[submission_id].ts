import type { APIContext } from "astro";
import { z } from "zod";

import { reviewSubmission, reviewSubmissionBodySchema } from "../../../../../lib/services/submissions.service.ts";
import { isAdmin, requireUserId } from "../../../../../lib/utils/auth.ts";
import { errorResponse, jsonResponse } from "../../../../../lib/utils/errors.ts";

export const prerender = false;

export async function PATCH({ params, request, locals }: APIContext): Promise<Response> {
  const submissionId = z.string().uuid().safeParse(params.submission_id);
  if (!submissionId.success) return errorResponse("invalid_query", "Invalid submission_id format.", 400);

  try {
    const adminUserId = await requireUserId(locals.supabase);
    const admin = await isAdmin(locals.supabase);
    if (!admin) return errorResponse("forbidden", "Admin privileges required.", 403);

    const body = await request.json().catch(() => null);
    const parsedBody = reviewSubmissionBodySchema.safeParse(body);
    if (!parsedBody.success) return errorResponse("invalid_body", "Invalid request body.", 400);

    const dto = await reviewSubmission(locals.supabase, submissionId.data, adminUserId, parsedBody.data);
    if (!dto) return errorResponse("not_found", "Submission not found.", 404);
    return jsonResponse(dto, 200);
  } catch (err) {
    if (err instanceof Error && err.message === "unauthorized") {
      return errorResponse("unauthorized", "Missing/invalid token.", 401);
    }
    if (err instanceof Error && err.message === "invalid_status_transition") {
      return errorResponse("invalid_body", "Invalid status transition.", 400);
    }
    // eslint-disable-next-line no-console
    console.error("PATCH /api/v1/admin/submissions/{submission_id} failed", err);
    return errorResponse("internal_error", "Unexpected error, please try again later.", 500);
  }
}

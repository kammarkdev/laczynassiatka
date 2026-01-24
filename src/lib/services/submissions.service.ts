import { z } from "zod";

import type { SupabaseClient } from "../../db/supabase.client.ts";
import type {
  CreateSubmissionCommand,
  CreateSubmissionResponseDto,
  ListAdminSubmissionsResponseDto,
  ListMySubmissionsResponseDto,
  ReviewSubmissionCommand,
  ReviewSubmissionResponseDto,
} from "../../types.ts";

type SubmissionStatus = "pending" | "accepted" | "rejected";

import { getRange } from "../utils/validation.ts";

export const createSubmissionBodySchema = z.object({
  submission_data: z.object({
    club: z.object({
      name: z.string().min(1).max(200),
      country_code: z.string().length(2),
    }),
    season: z
      .string()
      .regex(/^[0-9]{4}\/[0-9]{4}$/)
      .refine((val) => {
        const [y1, y2] = val.split("/").map(Number);
        return y2 === y1 + 1;
      }, "Field 'season' must be in format YYYY/YYYY+1."),
    league: z.string().min(1).max(200).optional(),
    players: z.array(
      z.object({
        name: z.string().min(1).max(100),
        surname: z.string().min(1).max(100),
        position: z.string().min(1),
        jersey_number: z.number().int().min(1).max(99).nullable().optional(),
      })
    ),
  }),
});

export async function createSubmission(
  supabase: SupabaseClient,
  userId: string,
  command: CreateSubmissionCommand
): Promise<CreateSubmissionResponseDto> {
  const { data, error } = await supabase
    .from("user_submissions")
    .insert({ user_id: userId, submission_data: command.submission_data as unknown, status: "pending" })
    .select("id, status, created_at")
    .single();
  if (error) throw error;
  return { id: data.id, status: data.status as unknown as SubmissionStatus, created_at: data.created_at };
}

export const listMySubmissionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["pending", "accepted", "rejected"]).optional(),
});

export type ListMySubmissionsQuery = z.infer<typeof listMySubmissionsQuerySchema>;

export async function listMySubmissions(
  supabase: SupabaseClient,
  userId: string,
  query: ListMySubmissionsQuery
): Promise<ListMySubmissionsResponseDto> {
  const { from, to } = getRange(query.page, query.page_size);

  let qb = supabase
    .from("user_submissions")
    .select("id, status, created_at, reviewed_at, rejection_reason", { count: "exact" })
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (query.status) qb = qb.eq("status", query.status);

  const { data, error, count } = await qb.range(from, to);
  if (error) throw error;

  return {
    data: (data ?? []).map((r) => ({
      id: r.id,
      status: r.status as unknown as SubmissionStatus,
      created_at: r.created_at,
      reviewed_at: r.reviewed_at,
      rejection_reason: r.rejection_reason,
    })),
    pagination: { page: query.page, page_size: query.page_size, total: count ?? 0 },
  };
}

export const listAdminSubmissionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["pending", "accepted", "rejected"]).optional(),
});

export type ListAdminSubmissionsQuery = z.infer<typeof listAdminSubmissionsQuerySchema>;

export async function listAdminSubmissions(
  supabase: SupabaseClient,
  query: ListAdminSubmissionsQuery
): Promise<ListAdminSubmissionsResponseDto> {
  const { from, to } = getRange(query.page, query.page_size);

  let qb = supabase.from("user_submissions").select("*", { count: "exact" }).order("created_at", { ascending: false });
  if (query.status) qb = qb.eq("status", query.status);

  const { data, error, count } = await qb.range(from, to);
  if (error) throw error;

  return {
    data: (data ?? []).map((r) => ({
      id: r.id,
      user_id: r.user_id,
      submission_data: r.submission_data,
      status: r.status as unknown as SubmissionStatus,
      created_at: r.created_at,
      reviewed_at: r.reviewed_at,
      reviewed_by: r.reviewed_by,
      rejection_reason: r.rejection_reason,
    })),
    pagination: { page: query.page, page_size: query.page_size, total: count ?? 0 },
  };
}

export const reviewSubmissionBodySchema = z.object({
  status: z.enum(["accepted", "rejected"]),
  rejection_reason: z.string().nullable().optional(),
});

export async function reviewSubmission(
  supabase: SupabaseClient,
  submissionId: string,
  adminUserId: string,
  command: ReviewSubmissionCommand
): Promise<ReviewSubmissionResponseDto | null> {
  const { data: existing, error: existingErr } = await supabase
    .from("user_submissions")
    .select("id, status")
    .eq("id", submissionId)
    .maybeSingle();
  if (existingErr) throw existingErr;
  if (!existing) return null;
  if (existing.status !== "pending") throw new Error("invalid_status_transition");

  const { data, error } = await supabase
    .from("user_submissions")
    .update({
      status: command.status,
      reviewed_at: new Date().toISOString(),
      reviewed_by: adminUserId,
      rejection_reason: command.rejection_reason ?? null,
    })
    .eq("id", submissionId)
    .select("id, status, reviewed_at, reviewed_by")
    .single();
  if (error) throw error;

  return {
    id: data.id,
    status: data.status as unknown as SubmissionStatus,
    reviewed_at: data.reviewed_at,
    reviewed_by: data.reviewed_by,
  };
}

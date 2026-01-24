import { apiFetch } from "./client.ts";
import type {
  CreateSubmissionCommand,
  CreateSubmissionResponseDto,
  ListAdminSubmissionsResponseDto,
  ListMySubmissionsResponseDto,
  ReviewSubmissionCommand,
  ReviewSubmissionResponseDto,
} from "../../types.ts";

export async function createSubmission(
  command: CreateSubmissionCommand
): Promise<CreateSubmissionResponseDto> {
  return apiFetch<CreateSubmissionResponseDto>("/submissions", {
    method: "POST",
    body: JSON.stringify(command),
  });
}

export async function fetchMySubmissions(
  status?: string,
  page: number = 1,
  pageSize: number = 20
): Promise<ListMySubmissionsResponseDto> {
  const params = new URLSearchParams();
  if (status) params.append("status", status);
  params.append("page", page.toString());
  params.append("page_size", pageSize.toString());
  return apiFetch<ListMySubmissionsResponseDto>(`/me/submissions?${params.toString()}`);
}

export async function fetchAdminSubmissions(
  status?: string,
  page: number = 1,
  pageSize: number = 20
): Promise<ListAdminSubmissionsResponseDto> {
  const params = new URLSearchParams();
  if (status) params.append("status", status);
  params.append("page", page.toString());
  params.append("page_size", pageSize.toString());
  return apiFetch<ListAdminSubmissionsResponseDto>(`/admin/submissions?${params.toString()}`);
}

export async function reviewSubmission(
  submissionId: string,
  command: ReviewSubmissionCommand
): Promise<ReviewSubmissionResponseDto> {
  return apiFetch<ReviewSubmissionResponseDto>(`/admin/submissions/${submissionId}`, {
    method: "PATCH",
    body: JSON.stringify(command),
  });
}


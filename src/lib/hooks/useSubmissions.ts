import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createSubmission,
  fetchMySubmissions,
  fetchAdminSubmissions,
  reviewSubmission,
} from "../api/submissions.ts";
import type {
  CreateSubmissionCommand,
  CreateSubmissionResponseDto,
  ListMySubmissionsResponseDto,
  ListAdminSubmissionsResponseDto,
  ReviewSubmissionCommand,
  ReviewSubmissionResponseDto,
} from "../../types.ts";

export function useMySubmissions(
  status?: string,
  page: number = 1,
  pageSize: number = 20
) {
  return useQuery<ListMySubmissionsResponseDto>({
    queryKey: ["my-submissions", status, page, pageSize],
    queryFn: () => fetchMySubmissions(status, page, pageSize),
    staleTime: 30000, // 30s
  });
}

export function useAdminSubmissions(
  status?: string,
  page: number = 1,
  pageSize: number = 20
) {
  return useQuery<ListAdminSubmissionsResponseDto>({
    queryKey: ["admin-submissions", status, page, pageSize],
    queryFn: () => fetchAdminSubmissions(status, page, pageSize),
    staleTime: 30000, // 30s
  });
}

export function useCreateSubmission() {
  const queryClient = useQueryClient();
  return useMutation<CreateSubmissionResponseDto, Error, CreateSubmissionCommand>({
    mutationFn: createSubmission,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-submissions"] });
    },
  });
}

export function useReviewSubmission() {
  const queryClient = useQueryClient();
  return useMutation<
    ReviewSubmissionResponseDto,
    Error,
    { submissionId: string; command: ReviewSubmissionCommand }
  >({
    mutationFn: ({ submissionId, command }) => reviewSubmission(submissionId, command),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-submissions"] });
    },
  });
}


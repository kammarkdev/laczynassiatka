import { useState } from "react";
import { useAdminSubmissions, useReviewSubmission } from "../lib/hooks/useSubmissions";
import { SubmissionReviewCard } from "./SubmissionReviewCard";
import { EmptyState } from "./EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";

export function AdminSubmissionsList() {
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useAdminSubmissions(statusFilter, page, 20);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-8 w-64 mb-4" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data || data.data.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <EmptyState title="Brak zgłoszeń" description="Nie ma zgłoszeń do przeglądu." />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Zgłoszenia</h1>
        <Select
          value={statusFilter || "all"}
          onValueChange={(value) => setStatusFilter(value === "all" ? undefined : value)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filtruj status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Wszystkie</SelectItem>
            <SelectItem value="pending">Oczekujące</SelectItem>
            <SelectItem value="accepted">Zaakceptowane</SelectItem>
            <SelectItem value="rejected">Odrzucone</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {data.data.map((submission) => (
          <SubmissionReviewCard key={submission.id} submission={submission} />
        ))}
      </div>

      {data.pagination.total > data.pagination.page_size && (
        <div className="mt-6">
          <Pagination
            currentPage={page}
            totalPages={Math.ceil(data.pagination.total / data.pagination.page_size)}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}


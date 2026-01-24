import { useState } from "react";
import { useAiLogs } from "../lib/hooks/useAiLogs";
import { AiLogCard } from "./AiLogCard";
import { EmptyState } from "./EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pagination } from "@/components/ui/pagination";
import type { AiLogsFilters } from "../lib/api/ai-logs";

export function AiLogsList() {
  const [filters, setFilters] = useState<AiLogsFilters>({});
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useAiLogs(filters, page, 20);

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
        <EmptyState title="Brak logów" description="Nie znaleziono logów AI." />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Logi AI</h1>

      <div className="mb-6 space-y-4 p-4 border rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <Label htmlFor="actionType">Typ działania</Label>
            <Select
              value={filters.action_type || "all"}
              onValueChange={(value) =>
                setFilters({ ...filters, action_type: value === "all" ? undefined : value })
              }
            >
              <SelectTrigger id="actionType">
                <SelectValue placeholder="Wszystkie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Wszystkie</SelectItem>
                <SelectItem value="search">Search</SelectItem>
                <SelectItem value="update">Update</SelectItem>
                <SelectItem value="analysis">Analysis</SelectItem>
                <SelectItem value="error">Error</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="resultStatus">Status wyniku</Label>
            <Select
              value={filters.result_status || "all"}
              onValueChange={(value) =>
                setFilters({ ...filters, result_status: value === "all" ? undefined : value })
              }
            >
              <SelectTrigger id="resultStatus">
                <SelectValue placeholder="Wszystkie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Wszystkie</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="failure">Failure</SelectItem>
                <SelectItem value="partial">Partial</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="fromDate">Od</Label>
            <Input
              id="fromDate"
              type="date"
              value={filters.from ? new Date(filters.from).toISOString().split("T")[0] : ""}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  from: e.target.value ? new Date(e.target.value).toISOString() : undefined,
                })
              }
            />
          </div>

          <div>
            <Label htmlFor="toDate">Do</Label>
            <Input
              id="toDate"
              type="date"
              value={filters.to ? new Date(filters.to).toISOString().split("T")[0] : ""}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  to: e.target.value ? new Date(e.target.value).toISOString() : undefined,
                })
              }
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {data.data.map((log) => (
          <AiLogCard key={log.id} log={log} />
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


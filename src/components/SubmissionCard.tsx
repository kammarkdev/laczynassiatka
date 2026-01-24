import { useState } from "react";
import type { MySubmissionSummaryDto } from "../../types.ts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp } from "lucide-react";

interface SubmissionCardProps {
  submission: MySubmissionSummaryDto;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusBadgeVariant(status: string): "default" | "secondary" | "destructive" {
  switch (status) {
    case "accepted":
      return "default";
    case "rejected":
      return "destructive";
    default:
      return "secondary";
  }
}

export function SubmissionCard({ submission }: SubmissionCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CardTitle className="text-lg">Zgłoszenie #{submission.id.slice(0, 8)}</CardTitle>
            <Badge variant={getStatusBadgeVariant(submission.status)}>
              {submission.status === "pending" && "Oczekujące"}
              {submission.status === "accepted" && "Zaakceptowane"}
              {submission.status === "rejected" && "Odrzucone"}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm">
          <div>
            <span className="text-muted-foreground">Data utworzenia:</span> {formatDate(submission.created_at)}
          </div>
          {submission.reviewed_at && (
            <div>
              <span className="text-muted-foreground">Data recenzji:</span> {formatDate(submission.reviewed_at)}
            </div>
          )}
          {submission.rejection_reason && (
            <div>
              <span className="text-muted-foreground">Powód odrzucenia:</span>{" "}
              <span className="text-destructive">{submission.rejection_reason}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}


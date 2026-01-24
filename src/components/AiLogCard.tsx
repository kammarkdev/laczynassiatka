import { useState } from "react";
import type { AiLogDto } from "../../types.ts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp } from "lucide-react";

interface AiLogCardProps {
  log: AiLogDto;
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
    case "success":
      return "default";
    case "failure":
      return "destructive";
    default:
      return "secondary";
  }
}

export function AiLogCard({ log }: AiLogCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-wrap">
            <CardTitle className="text-lg">{log.action_type}</CardTitle>
            <Badge variant={getStatusBadgeVariant(log.result_status)}>{log.result_status}</Badge>
            <span className="text-sm text-muted-foreground">{formatDate(log.created_at)}</span>
            {log.execution_time_ms && (
              <span className="text-sm text-muted-foreground">
                {log.execution_time_ms}ms
              </span>
            )}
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
        {log.source_url && (
          <div className="mb-2 text-sm">
            <span className="text-muted-foreground">Źródło:</span>{" "}
            <a href={log.source_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              {log.source_url}
            </a>
          </div>
        )}
        {isExpanded && log.result_data && (
          <div className="mt-4 bg-muted p-4 rounded-md">
            <pre className="text-xs overflow-x-auto">
              <code>{JSON.stringify(log.result_data, null, 2)}</code>
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
}


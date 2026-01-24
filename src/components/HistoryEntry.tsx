import type { PlayerHistoryEntryDto } from "../../types.ts";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";

interface HistoryEntryProps {
  entry: PlayerHistoryEntryDto;
}

export function HistoryEntry({ entry }: HistoryEntryProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div>
              <div className="font-semibold text-lg">
                <a
                  href={`/clubs/${entry.club_id}?season=${entry.season}`}
                  className="hover:underline"
                >
                  {entry.club_name}
                </a>
              </div>
              <div className="text-sm text-muted-foreground">
                Sezon {entry.season} {entry.jersey_number && `• #${entry.jersey_number}`}
              </div>
              {entry.league_names.length > 0 && (
                <div className="text-xs text-muted-foreground mt-1">
                  {entry.league_names.join(", ")}
                </div>
              )}
            </div>
          </div>
          {entry.is_player_changed_the_club && (
            <Badge variant="secondary" className="flex items-center gap-1">
              <ArrowRight className="h-3 w-3" />
              Transfer
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}


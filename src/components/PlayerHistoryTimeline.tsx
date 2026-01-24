import type { PlayerHistoryResponseDto } from "../../types.ts";
import { HistoryEntry } from "./HistoryEntry";

interface PlayerHistoryTimelineProps {
  history: PlayerHistoryResponseDto;
}

export function PlayerHistoryTimeline({ history }: PlayerHistoryTimelineProps) {
  if (!history.entries || history.entries.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-muted-foreground">Brak historii klubów</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-6">Historia klubów</h2>
      <div className="space-y-4">
        {history.entries.map((entry, index) => (
          <HistoryEntry key={`${entry.club_id}-${entry.season}-${index}`} entry={entry} />
        ))}
      </div>
    </div>
  );
}


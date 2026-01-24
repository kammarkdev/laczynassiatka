import { usePlayer, usePlayerHistory } from "../lib/hooks/usePlayer";
import { PlayerProfile } from "./PlayerProfile";
import { PlayerHistoryTimeline } from "./PlayerHistoryTimeline";
import { EmptyState } from "./EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { Breadcrumbs } from "./Breadcrumbs";

interface PlayerViewProps {
  playerId: string;
}

export function PlayerView({ playerId }: PlayerViewProps) {
  const { data: player, isLoading: playerLoading, error: playerError } = usePlayer(playerId);
  const { data: history, isLoading: historyLoading } = usePlayerHistory(playerId);

  if (playerLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-8 w-64 mb-4" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (playerError || !player) {
    return (
      <div className="container mx-auto px-4 py-8">
        <EmptyState title="Zawodnik nie został znaleziony" description="Nie znaleziono zawodnika o podanym ID" />
      </div>
    );
  }

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Strona główna", href: "/" },
          { label: `${player.name} ${player.surname}`, href: `/players/${playerId}` },
        ]}
      />
      <PlayerProfile player={player} />
      {!historyLoading && history && <PlayerHistoryTimeline history={history} />}
    </>
  );
}


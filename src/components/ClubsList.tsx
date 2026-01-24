import { useLeague, useLeagueClubs } from "../lib/hooks/useLeague";
import { useCurrentSeason } from "../lib/hooks/useSeasons";
import { ClubCard } from "./ClubCard";
import { EmptyState } from "./EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { Breadcrumbs } from "./Breadcrumbs";

interface ClubsListProps {
  leagueId: string;
  season?: string;
}

export function ClubsList({ leagueId, season: propSeason }: ClubsListProps) {
  const { data: currentSeasonData } = useCurrentSeason();
  const season = propSeason || currentSeasonData || "2024/2025";
  const { data: league, isLoading: leagueLoading } = useLeague(leagueId);
  const { data: clubsData, isLoading: clubsLoading, error } = useLeagueClubs(leagueId, season);

  if (leagueLoading || clubsLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-8 w-64 mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !clubsData || clubsData.clubs.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        {league && (
          <Breadcrumbs
            items={[
              { label: "Strona główna", href: "/" },
              { label: league.name, href: `/leagues/${leagueId}` },
            ]}
          />
        )}
        <EmptyState
          title="Brak klubów w lidze"
          description={`Nie znaleziono klubów w lidze ${league?.name || ""} dla sezonu ${season}`}
        />
      </div>
    );
  }

  // Sort clubs alphabetically
  const sortedClubs = [...clubsData.clubs].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="container mx-auto px-4 py-8">
      {league && (
        <Breadcrumbs
          items={[
            { label: "Strona główna", href: "/" },
            { label: league.name, href: `/leagues/${leagueId}` },
          ]}
        />
      )}
      <h1 className="text-3xl font-bold mb-2">{league?.name || "Kluby"}</h1>
      <p className="text-muted-foreground mb-6">Sezon {season}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedClubs.map((club) => (
          <ClubCard key={club.club_id} club={club} season={season} />
        ))}
      </div>
    </div>
  );
}


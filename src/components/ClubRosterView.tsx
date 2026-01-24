import { useClubRoster } from "../lib/hooks/useClub";
import { useCurrentSeason } from "../lib/hooks/useSeasons";
import { ClubHeader } from "./ClubHeader";
import { RosterTable } from "./RosterTable";
import { RosterTableMobile } from "./RosterTableMobile";
import { StaffSection } from "./StaffSection";
import { EmptyState } from "./EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { Breadcrumbs } from "./Breadcrumbs";

interface ClubRosterViewProps {
  clubId: string;
  season?: string;
}

export function ClubRosterView({ clubId, season: propSeason }: ClubRosterViewProps) {
  const { data: currentSeasonData } = useCurrentSeason();
  const season = propSeason || currentSeasonData || "2024/2025";
  const { data, isLoading, error } = useClubRoster(clubId, season, true);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-8 w-64 mb-4" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container mx-auto px-4 py-8">
        <EmptyState
          title="Brak składu dla sezonu"
          description={`Klub nie ma składu dla sezonu ${season}`}
        />
      </div>
    );
  }

  const handlePlayerClick = (playerId: string) => {
    window.location.href = `/players/${playerId}`;
  };

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Strona główna", href: "/" },
          ...(data.league
            ? [
                { label: data.league.name, href: `/leagues/${data.league.id}` },
                { label: "Skład", href: `/clubs/${clubId}` },
              ]
            : [{ label: "Skład", href: `/clubs/${clubId}` }]),
        ]}
      />
      <ClubHeader clubId={clubId} currentSeason={season} league={data.league} />
      <div className="container mx-auto px-4 py-8">
        {data.players.length > 0 ? (
          <>
            <div className="hidden md:block">
              <RosterTable players={data.players} onPlayerClick={handlePlayerClick} />
            </div>
            <RosterTableMobile players={data.players} onPlayerClick={handlePlayerClick} />
          </>
        ) : (
          <EmptyState title="Brak zawodników" description="Klub nie ma zawodników w tym sezonie" />
        )}
      </div>
      {data.staff.length > 0 && <StaffSection staff={data.staff} />}
    </>
  );
}


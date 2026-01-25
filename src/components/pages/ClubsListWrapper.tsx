import { AppProviders } from "../AppProviders";
import { ClubsList } from "../ClubsList";

interface ClubsListWrapperProps {
  leagueId: string;
  season?: string;
}

export function ClubsListWrapper({ leagueId, season }: ClubsListWrapperProps) {
  return (
    <AppProviders>
      <ClubsList leagueId={leagueId} season={season} />
    </AppProviders>
  );
}

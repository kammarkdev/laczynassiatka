import { AppProviders } from "../AppProviders";
import { ClubRosterView } from "../ClubRosterView";

interface ClubRosterViewWrapperProps {
  clubId: string;
  season?: string;
}

export function ClubRosterViewWrapper({ clubId, season }: ClubRosterViewWrapperProps) {
  return (
    <AppProviders>
      <ClubRosterView clubId={clubId} season={season} />
    </AppProviders>
  );
}

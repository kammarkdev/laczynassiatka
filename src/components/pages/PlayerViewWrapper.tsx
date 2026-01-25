import { AppProviders } from "../AppProviders";
import { PlayerView } from "../PlayerView";

interface PlayerViewWrapperProps {
  playerId: string;
}

export function PlayerViewWrapper({ playerId }: PlayerViewWrapperProps) {
  return (
    <AppProviders>
      <PlayerView playerId={playerId} />
    </AppProviders>
  );
}

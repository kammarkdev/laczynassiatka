import { Link } from "astro:transitions/client";
import type { ClubRosterPlayerDto } from "../../types.ts";
import { RosterCard } from "./RosterCard";

interface RosterTableMobileProps {
  players: ClubRosterPlayerDto[];
  onPlayerClick: (playerId: string) => void;
}

export function RosterTableMobile({ players, onPlayerClick }: RosterTableMobileProps) {
  return (
    <div className="space-y-4 md:hidden">
      {players.map((player) => (
        <RosterCard key={player.player_id} player={player} onPlayerClick={onPlayerClick} />
      ))}
    </div>
  );
}


import type { ClubRosterPlayerDto } from "../../types.ts";
import { CountryFlag } from "./CountryFlag";
import { TableCell, TableRow } from "@/components/ui/table";
import { getPositionName } from "../lib/utils/positions";

interface RosterTableRowProps {
  player: ClubRosterPlayerDto;
  onPlayerClick: (playerId: string) => void;
}

function formatDate(dateString: string | null): string {
  if (!dateString) return "—";
  const date = new Date(dateString);
  return date.toLocaleDateString("pl-PL", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function RosterTableRow({ player, onPlayerClick }: RosterTableRowProps) {
  const isTransferred = player.is_player_changed_the_club;
  const className = isTransferred ? "opacity-50" : "";

  return (
    <TableRow className={className}>
      <TableCell>{player.jersey_number ?? "—"}</TableCell>
      <TableCell>
        <a
          href={`/players/${player.player_id}`}
          onClick={(e) => {
            e.preventDefault();
            onPlayerClick(player.player_id);
          }}
          className="font-medium hover:underline"
        >
          {player.name} {player.surname}
        </a>
      </TableCell>
      <TableCell>{formatDate(player.birthday)}</TableCell>
      <TableCell>{player.height ? `${player.height} cm` : "—"}</TableCell>
      <TableCell>{player.weight ? `${player.weight} kg` : "—"}</TableCell>
      <TableCell>{player.attack_reach ? `${player.attack_reach} cm` : "—"}</TableCell>
      <TableCell>{player.block_reach ? `${player.block_reach} cm` : "—"}</TableCell>
      <TableCell>
        <CountryFlag countryCode={player.country_code} size={20} />
      </TableCell>
      <TableCell>{getPositionName(player.position)}</TableCell>
    </TableRow>
  );
}


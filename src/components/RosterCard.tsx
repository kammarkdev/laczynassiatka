import type { ClubRosterPlayerDto } from "../../types.ts";
import { CountryFlag } from "./CountryFlag";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPositionName } from "../lib/utils/positions";

interface RosterCardProps {
  player: ClubRosterPlayerDto;
  onPlayerClick: (playerId: string) => void;
}

function formatDate(dateString: string | null): string {
  if (!dateString) return "—";
  const date = new Date(dateString);
  return date.toLocaleDateString("pl-PL", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function RosterCard({ player, onPlayerClick }: RosterCardProps) {
  const isTransferred = player.is_player_changed_the_club;
  const className = isTransferred ? "opacity-50" : "";

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <a
            href={`/players/${player.player_id}`}
            onClick={(e) => {
              e.preventDefault();
              onPlayerClick(player.player_id);
            }}
            className="hover:underline"
          >
            {player.name} {player.surname}
          </a>
          <span className="text-sm font-normal">#{player.jersey_number ?? "—"}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Data urodzenia:</span>
          <span>{formatDate(player.birthday)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Wzrost:</span>
          <span>{player.height ? `${player.height} cm` : "—"}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Waga:</span>
          <span>{player.weight ? `${player.weight} kg` : "—"}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Zasięg ataku:</span>
          <span>{player.attack_reach ? `${player.attack_reach} cm` : "—"}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Zasięg bloku:</span>
          <span>{player.block_reach ? `${player.block_reach} cm` : "—"}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Kraj:</span>
          <CountryFlag countryCode={player.country_code} size={20} />
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Pozycja:</span>
          <span>{getPositionName(player.position)}</span>
        </div>
      </CardContent>
    </Card>
  );
}


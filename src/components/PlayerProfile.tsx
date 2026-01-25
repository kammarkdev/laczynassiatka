import type { PlayerDto } from "../../types.ts";
import { CountryFlag } from "./CountryFlag";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPositionName } from "../lib/utils/positions";

interface PlayerProfileProps {
  player: PlayerDto;
}

function formatDate(dateString: string | null): string {
  if (!dateString) return "—";
  const date = new Date(dateString);
  return date.toLocaleDateString("pl-PL", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function calculateAge(birthday: string | null): number | null {
  if (!birthday) return null;
  const today = new Date();
  const birth = new Date(birthday);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export function PlayerProfile({ player }: PlayerProfileProps) {
  const age = calculateAge(player.birthday);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">
          {player.name} {player.surname}
        </h1>
        <div className="flex items-center gap-2 text-muted-foreground">
          <CountryFlag countryCode={player.country_code} size={24} />
          <span>{player.country_code}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Podstawowe informacje</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="text-muted-foreground">Data urodzenia:</span>{" "}
              {formatDate(player.birthday)} {age !== null && `(${age} lat)`}
            </div>
            <div>
              <span className="text-muted-foreground">Pozycja:</span> {getPositionName(player.position)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Wymiary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="text-muted-foreground">Wzrost:</span>{" "}
              {player.height ? `${player.height} cm` : "—"}
            </div>
            <div>
              <span className="text-muted-foreground">Waga:</span>{" "}
              {player.weight ? `${player.weight} kg` : "—"}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Zasięgi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="text-muted-foreground">Zasięg ataku:</span>{" "}
              {player.attack_reach ? `${player.attack_reach} cm` : "—"}
            </div>
            <div>
              <span className="text-muted-foreground">Zasięg bloku:</span>{" "}
              {player.block_reach ? `${player.block_reach} cm` : "—"}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


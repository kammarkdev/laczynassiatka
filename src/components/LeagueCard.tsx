import type { LeagueWithSeasonsDto } from "../../types.ts";
import { CountryFlag } from "./CountryFlag";
import { Card, CardContent } from "@/components/ui/card";

interface LeagueCardProps {
  league: LeagueWithSeasonsDto;
  season: string;
}

export function LeagueCard({ league, season }: LeagueCardProps) {
  return (
    <a href={`/leagues/${league.id}?season=${season}`}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <CountryFlag countryCode={league.country_code} size={32} />
            <div>
              <h3 className="font-semibold text-lg">{league.name}</h3>
              <p className="text-sm text-muted-foreground">Sezon {season}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </a>
  );
}


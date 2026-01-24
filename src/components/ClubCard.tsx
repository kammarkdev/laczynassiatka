import type { LeagueClubInSeasonDto } from "../../types.ts";
import { CountryFlag } from "./CountryFlag";
import { Card, CardContent } from "@/components/ui/card";

interface ClubCardProps {
  club: LeagueClubInSeasonDto;
  season: string;
}

export function ClubCard({ club, season }: ClubCardProps) {
  return (
    <a href={`/clubs/${club.club_id}?season=${season}`}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <CountryFlag countryCode={club.country_code} size={32} />
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{club.name}</h3>
              {club.city && <p className="text-sm text-muted-foreground">{club.city}</p>}
            </div>
          </div>
        </CardContent>
      </Card>
    </a>
  );
}


import type { LeagueWithSeasonsDto } from "../../types.ts";
import { LeagueCard } from "./LeagueCard";
import { CountryFlag } from "./CountryFlag";

interface CountrySectionProps {
  countryCode: string;
  leagues: LeagueWithSeasonsDto[];
  season: string;
}

export function CountrySection({ countryCode, leagues, season }: CountrySectionProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <CountryFlag countryCode={countryCode} size={24} />
        <h2 className="text-2xl font-semibold">{countryCode}</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {leagues.map((league) => (
          <LeagueCard key={league.id} league={league} season={season} />
        ))}
      </div>
    </section>
  );
}


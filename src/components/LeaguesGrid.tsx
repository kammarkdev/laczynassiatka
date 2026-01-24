import { useLeagues } from "../lib/hooks/useLeagues";
import { useCurrentSeason } from "../lib/hooks/useSeasons";
import { CountrySection } from "./CountrySection";
import { EmptyState } from "./EmptyState";
import { Skeleton } from "@/components/ui/skeleton";

interface LeaguesGridProps {
  season?: string;
}

export function LeaguesGrid({ season: propSeason }: LeaguesGridProps) {
  const { data: currentSeasonData } = useCurrentSeason();
  const season = propSeason || currentSeasonData || "2024/2025";
  const { data, isLoading, error } = useLeagues(season);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data || data.data.length === 0) {
    return (
      <EmptyState
        title="Brak lig w aktualnym sezonie"
        description={`Nie znaleziono lig dla sezonu ${season}`}
      />
    );
  }

  // Group leagues by country
  const groupedByCountry = new Map<string, typeof data.data>();
  for (const league of data.data) {
    const countryCode = league.country_code;
    if (!groupedByCountry.has(countryCode)) {
      groupedByCountry.set(countryCode, []);
    }
    groupedByCountry.get(countryCode)!.push(league);
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Ligi w sezonie {season}</h1>
      <div className="space-y-8">
        {Array.from(groupedByCountry.entries()).map(([countryCode, leagues]) => (
          <CountrySection key={countryCode} countryCode={countryCode} leagues={leagues} season={season} />
        ))}
      </div>
    </div>
  );
}


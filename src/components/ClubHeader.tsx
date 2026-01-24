import { useClubSeasons } from "../lib/hooks/useClub";
import { SeasonSelector } from "./SeasonSelector";
import { FavoriteButton } from "./FavoriteButton";
import { useAuth } from "../lib/contexts/AuthContext";
import { useFavoriteClubs } from "../lib/hooks/useFavorites";

interface ClubHeaderProps {
  clubId: string;
  currentSeason: string;
  league: {
    id: string;
    name: string;
    country_code: string;
  } | null;
}

export function ClubHeader({ clubId, currentSeason, league }: ClubHeaderProps) {
  const { user } = useAuth();
  const { data: seasonsData } = useClubSeasons(clubId);
  const { data: favoritesData } = useFavoriteClubs();
  const seasons = seasonsData?.seasons || [];
  const isFavorite = favoritesData?.clubs.some((c) => c.club_id === clubId) || false;

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">Skład klubu</h1>
          {league && (
            <p className="text-muted-foreground">
              {league.name} • Sezon {currentSeason}
            </p>
          )}
        </div>
        <div className="flex items-center gap-4">
          {user && <FavoriteButton clubId={clubId} isFavorite={isFavorite} />}
          <SeasonSelector
            clubId={clubId}
            currentSeason={currentSeason}
            seasons={seasons}
            onSeasonChange={(season) => {
              const url = new URL(window.location.href);
              url.searchParams.set("season", season);
              window.location.href = url.toString();
            }}
          />
        </div>
      </div>
    </div>
  );
}


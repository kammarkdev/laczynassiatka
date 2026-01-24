import { AppProviders } from "../AppProviders";
import { FavoriteClubsList } from "../FavoriteClubsList";

export function FavoritesPageWrapper() {
  return (
    <AppProviders>
      <FavoriteClubsList />
    </AppProviders>
  );
}

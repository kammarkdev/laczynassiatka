import { useFavoriteClubs } from "../lib/hooks/useFavorites";
import { FavoriteClubCard } from "./FavoriteClubCard";
import { EmptyState } from "./EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { Breadcrumbs } from "./Breadcrumbs";

export function FavoriteClubsList() {
  const { data, isLoading, error } = useFavoriteClubs();

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-8 w-64 mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data || data.clubs.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Breadcrumbs
          items={[
            { label: "Strona główna", href: "/" },
            { label: "Ulubione", href: "/favorites" },
          ]}
        />
        <EmptyState
          title="Brak ulubionych klubów"
          description="Nie masz jeszcze żadnych ulubionych klubów. Dodaj je ze stron klubów."
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumbs
        items={[
          { label: "Strona główna", href: "/" },
          { label: "Ulubione", href: "/favorites" },
        ]}
      />
      <h1 className="text-3xl font-bold mb-6">Ulubione kluby</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.clubs.map((club) => (
          <FavoriteClubCard key={club.club_id} club={club} />
        ))}
      </div>
    </div>
  );
}

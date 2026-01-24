import type { FavoriteClubWithDetailsDto } from "../../types.ts";
import { CountryFlag } from "./CountryFlag";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useRemoveFavoriteClub } from "../lib/hooks/useFavorites";
import { toast } from "sonner";

interface FavoriteClubCardProps {
  club: FavoriteClubWithDetailsDto;
}

export function FavoriteClubCard({ club }: FavoriteClubCardProps) {
  const removeMutation = useRemoveFavoriteClub();

  const handleRemove = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await removeMutation.mutateAsync(club.club_id);
      toast.success("Usunięto z ulubionych");
    } catch (error) {
      toast.error("Wystąpił błąd");
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow relative">
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2 right-2 z-10"
        onClick={handleRemove}
        disabled={removeMutation.isPending}
        aria-label="Usuń z ulubionych"
      >
        <X className="h-4 w-4" />
      </Button>
      <a href={`/clubs/${club.club_id}`}>
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <CountryFlag countryCode={club.country_code} size={32} />
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{club.name}</h3>
              {club.city && <p className="text-sm text-muted-foreground">{club.city}</p>}
            </div>
          </div>
        </CardContent>
      </a>
    </Card>
  );
}


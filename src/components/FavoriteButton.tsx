import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAddFavoriteClub, useRemoveFavoriteClub } from "../lib/hooks/useFavorites";
import { toast } from "sonner";

interface FavoriteButtonProps {
  clubId: string;
  isFavorite: boolean;
}

export function FavoriteButton({ clubId, isFavorite }: FavoriteButtonProps) {
  const addMutation = useAddFavoriteClub();
  const removeMutation = useRemoveFavoriteClub();

  const handleClick = async () => {
    try {
      if (isFavorite) {
        await removeMutation.mutateAsync(clubId);
        toast.success("Usunięto z ulubionych");
      } else {
        await addMutation.mutateAsync(clubId);
        toast.success("Dodano do ulubionych");
      }
    } catch (error) {
      toast.error("Wystąpił błąd");
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleClick}
      disabled={addMutation.isPending || removeMutation.isPending}
      aria-label={isFavorite ? "Usuń z ulubionych" : "Dodaj do ulubionych"}
    >
      <Heart className={`h-5 w-5 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
    </Button>
  );
}


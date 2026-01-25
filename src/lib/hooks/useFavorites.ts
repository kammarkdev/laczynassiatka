import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchFavoriteClubs, addFavoriteClub, removeFavoriteClub } from "../api/favorites.ts";
import { useAuth } from "../contexts/AuthContext.tsx";
import type { ListMyFavoriteClubsResponseDto, FavoriteClubDto } from "../../types.ts";

export function useFavoriteClubs() {
  const { user } = useAuth();
  return useQuery<ListMyFavoriteClubsResponseDto>({
    queryKey: ["favorite-clubs"],
    queryFn: fetchFavoriteClubs,
    enabled: !!user,
    staleTime: 300000, // 5min
  });
}

export function useAddFavoriteClub() {
  const queryClient = useQueryClient();
  return useMutation<FavoriteClubDto, Error, string>({
    mutationFn: addFavoriteClub,
    onMutate: async (clubId) => {
      await queryClient.cancelQueries({ queryKey: ["favorite-clubs"] });
      const previous = queryClient.getQueryData<ListMyFavoriteClubsResponseDto>(["favorite-clubs"]);
      queryClient.setQueryData<ListMyFavoriteClubsResponseDto>(["favorite-clubs"], (old) => {
        if (!old) return old;
        return {
          ...old,
          clubs: [...(old.clubs || []), { club_id: clubId } as FavoriteClubDto],
        };
      });
      return { previous };
    },
    onError: (_err, _clubId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["favorite-clubs"], context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["favorite-clubs"] });
    },
  });
}

export function useRemoveFavoriteClub() {
  const queryClient = useQueryClient();
  return useMutation<undefined, Error, string>({
    mutationFn: async (clubId: string) => {
      await removeFavoriteClub(clubId);
      return undefined;
    },
    onMutate: async (clubId) => {
      await queryClient.cancelQueries({ queryKey: ["favorite-clubs"] });
      const previous = queryClient.getQueryData<ListMyFavoriteClubsResponseDto>(["favorite-clubs"]);
      queryClient.setQueryData<ListMyFavoriteClubsResponseDto>(["favorite-clubs"], (old) => {
        if (!old) return old;
        return {
          ...old,
          clubs: (old.clubs || []).filter((c) => c.club_id !== clubId),
        };
      });
      return { previous };
    },
    onError: (_err, _clubId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["favorite-clubs"], context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["favorite-clubs"] });
    },
  });
}

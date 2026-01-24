import { apiFetch } from "./client.ts";
import type {
  AddFavoriteClubCommand,
  FavoriteClubDto,
  ListMyFavoriteClubsResponseDto,
} from "../../types.ts";

export async function fetchFavoriteClubs(): Promise<ListMyFavoriteClubsResponseDto> {
  return apiFetch<ListMyFavoriteClubsResponseDto>("/me/favorite-clubs");
}

export async function addFavoriteClub(clubId: string): Promise<FavoriteClubDto> {
  const command: AddFavoriteClubCommand = { club_id: clubId };
  return apiFetch<FavoriteClubDto>("/me/favorite-clubs", {
    method: "POST",
    body: JSON.stringify(command),
  });
}

export async function removeFavoriteClub(clubId: string): Promise<void> {
  await apiFetch(`/me/favorite-clubs/${clubId}`, {
    method: "DELETE",
  });
}


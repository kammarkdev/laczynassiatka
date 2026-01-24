import { apiFetch } from "./client.ts";
import type { ListSeasonsResponseDto } from "../../types.ts";

export async function fetchCurrentSeason(): Promise<string> {
  const data: ListSeasonsResponseDto = await apiFetch("/seasons");
  // Return the latest season (first in the list, if sorted DESC)
  return data.data[0] || "2024/2025"; // fallback
}

export async function fetchSeasons(): Promise<ListSeasonsResponseDto> {
  return apiFetch<ListSeasonsResponseDto>("/seasons");
}


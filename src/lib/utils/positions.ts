import type { PlayerPositionEnum } from "../../types";

export const POSITION_NAMES: Record<PlayerPositionEnum, string> = {
  outside_hitter: "Przyjmujący",
  opposite_hitter: "Atakujący",
  middle_blocker: "Środkowy",
  setter: "Rozgrywający",
  libero: "Libero",
};

export function getPositionName(position: PlayerPositionEnum): string {
  return POSITION_NAMES[position] || position;
}

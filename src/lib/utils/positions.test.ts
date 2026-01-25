import { describe, expect, it } from "vitest";
import { POSITION_NAMES, getPositionName } from "./positions";
import type { PlayerPositionEnum } from "../../types";

describe("POSITION_NAMES", () => {
  it("should contain all expected positions", () => {
    expect(POSITION_NAMES).toHaveProperty("outside_hitter");
    expect(POSITION_NAMES).toHaveProperty("opposite_hitter");
    expect(POSITION_NAMES).toHaveProperty("middle_blocker");
    expect(POSITION_NAMES).toHaveProperty("setter");
    expect(POSITION_NAMES).toHaveProperty("libero");
  });

  it("should have correct Polish names", () => {
    expect(POSITION_NAMES.outside_hitter).toBe("Przyjmujący");
    expect(POSITION_NAMES.opposite_hitter).toBe("Atakujący");
    expect(POSITION_NAMES.middle_blocker).toBe("Środkowy");
    expect(POSITION_NAMES.setter).toBe("Rozgrywający");
    expect(POSITION_NAMES.libero).toBe("Libero");
  });
});

describe("getPositionName", () => {
  it("should return correct name for outside_hitter", () => {
    expect(getPositionName("outside_hitter" as PlayerPositionEnum)).toBe("Przyjmujący");
  });

  it("should return correct name for opposite_hitter", () => {
    expect(getPositionName("opposite_hitter" as PlayerPositionEnum)).toBe("Atakujący");
  });

  it("should return correct name for middle_blocker", () => {
    expect(getPositionName("middle_blocker" as PlayerPositionEnum)).toBe("Środkowy");
  });

  it("should return correct name for setter", () => {
    expect(getPositionName("setter" as PlayerPositionEnum)).toBe("Rozgrywający");
  });

  it("should return correct name for libero", () => {
    expect(getPositionName("libero" as PlayerPositionEnum)).toBe("Libero");
  });

  it("should return original value for unknown position", () => {
    const unknownPosition = "unknown_position" as PlayerPositionEnum;
    expect(getPositionName(unknownPosition)).toBe("unknown_position");
  });

  it("should handle edge case with empty string", () => {
    const emptyPosition = "" as PlayerPositionEnum;
    expect(getPositionName(emptyPosition)).toBe("");
  });
});

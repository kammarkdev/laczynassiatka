import { describe, expect, it } from "vitest";
import { getRange, paginationSchema, uuidSchema, countryCodeSchema, seasonFormatSchema } from "./validation";

describe("getRange", () => {
  it("should calculate correct range for first page", () => {
    const result = getRange(1, 20);
    expect(result).toEqual({ from: 0, to: 19 });
  });

  it("should calculate correct range for second page", () => {
    const result = getRange(2, 20);
    expect(result).toEqual({ from: 20, to: 39 });
  });

  it("should calculate correct range for different page size", () => {
    const result = getRange(3, 10);
    expect(result).toEqual({ from: 20, to: 29 });
  });

  it("should handle page 1 with page size 1", () => {
    const result = getRange(1, 1);
    expect(result).toEqual({ from: 0, to: 0 });
  });

  it("should handle large page numbers", () => {
    const result = getRange(100, 50);
    expect(result).toEqual({ from: 4950, to: 4999 });
  });
});

describe("paginationSchema", () => {
  it("should accept valid pagination parameters", () => {
    const result = paginationSchema.parse({ page: 1, page_size: 20 });
    expect(result).toEqual({ page: 1, page_size: 20 });
  });

  it("should use default values when parameters are missing", () => {
    const result = paginationSchema.parse({});
    expect(result).toEqual({ page: 1, page_size: 20 });
  });

  it("should coerce string to number", () => {
    const result = paginationSchema.parse({ page: "5", page_size: "10" });
    expect(result).toEqual({ page: 5, page_size: 10 });
  });

  it("should reject page less than 1", () => {
    expect(() => paginationSchema.parse({ page: 0 })).toThrow();
  });

  it("should reject negative page", () => {
    expect(() => paginationSchema.parse({ page: -1 })).toThrow();
  });

  it("should reject page_size less than 1", () => {
    expect(() => paginationSchema.parse({ page_size: 0 })).toThrow();
  });

  it("should reject page_size greater than 100", () => {
    expect(() => paginationSchema.parse({ page_size: 101 })).toThrow();
  });

  it("should accept maximum page_size of 100", () => {
    const result = paginationSchema.parse({ page_size: 100 });
    expect(result.page_size).toBe(100);
  });

  it("should reject non-integer page", () => {
    expect(() => paginationSchema.parse({ page: 1.5 })).toThrow();
  });
});

describe("uuidSchema", () => {
  it("should accept valid UUID v4", () => {
    const validUuid = "550e8400-e29b-41d4-a716-446655440000";
    expect(uuidSchema.parse(validUuid)).toBe(validUuid);
  });

  it("should accept another valid UUID", () => {
    const validUuid = "6ba7b810-9dad-11d1-80b4-00c04fd430c8";
    expect(uuidSchema.parse(validUuid)).toBe(validUuid);
  });

  it("should reject invalid UUID format", () => {
    expect(() => uuidSchema.parse("not-a-uuid")).toThrow();
  });

  it("should reject UUID with incorrect length", () => {
    expect(() => uuidSchema.parse("550e8400-e29b-41d4-a716")).toThrow();
  });

  it("should reject UUID with invalid characters", () => {
    expect(() => uuidSchema.parse("550e8400-e29b-41d4-a716-44665544000g")).toThrow();
  });

  it("should reject empty string", () => {
    expect(() => uuidSchema.parse("")).toThrow();
  });
});

describe("countryCodeSchema", () => {
  it("should accept valid 2-letter country code", () => {
    expect(countryCodeSchema.parse("PL")).toBe("PL");
  });

  it("should accept lowercase country code", () => {
    expect(countryCodeSchema.parse("us")).toBe("us");
  });

  it("should reject single character", () => {
    expect(() => countryCodeSchema.parse("P")).toThrow();
  });

  it("should reject three characters", () => {
    expect(() => countryCodeSchema.parse("POL")).toThrow();
  });

  it("should reject empty string", () => {
    expect(() => countryCodeSchema.parse("")).toThrow();
  });

  it("should accept two-character strings including numbers", () => {
    // Note: The current schema only validates length, not character type
    // This is the actual behavior - it accepts any 2-character string
    expect(countryCodeSchema.parse("12")).toBe("12");
  });
});

describe("seasonFormatSchema", () => {
  it("should accept valid season format", () => {
    expect(seasonFormatSchema.parse("2023/2024")).toBe("2023/2024");
  });

  it("should accept different valid season", () => {
    expect(seasonFormatSchema.parse("2021/2022")).toBe("2021/2022");
  });

  it("should reject non-consecutive years", () => {
    expect(() => seasonFormatSchema.parse("2023/2025")).toThrow();
  });

  it("should reject years not in sequence", () => {
    expect(() => seasonFormatSchema.parse("2024/2023")).toThrow();
  });

  it("should reject wrong format with dash", () => {
    expect(() => seasonFormatSchema.parse("2023-2024")).toThrow();
  });

  it("should reject wrong format with space", () => {
    expect(() => seasonFormatSchema.parse("2023 2024")).toThrow();
  });

  it("should reject short year format", () => {
    expect(() => seasonFormatSchema.parse("23/24")).toThrow();
  });

  it("should reject single year", () => {
    expect(() => seasonFormatSchema.parse("2023")).toThrow();
  });

  it("should reject empty string", () => {
    expect(() => seasonFormatSchema.parse("")).toThrow();
  });

  it("should accept edge case with year 2000", () => {
    expect(seasonFormatSchema.parse("2000/2001")).toBe("2000/2001");
  });

  it("should accept future seasons", () => {
    expect(seasonFormatSchema.parse("2099/2100")).toBe("2099/2100");
  });

  it("should reject same year twice", () => {
    expect(() => seasonFormatSchema.parse("2023/2023")).toThrow();
  });
});

import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("should merge single class name", () => {
    expect(cn("text-red-500")).toBe("text-red-500");
  });

  it("should merge multiple class names", () => {
    expect(cn("text-red-500", "bg-blue-500")).toBe("text-red-500 bg-blue-500");
  });

  it("should handle conflicting Tailwind classes", () => {
    // twMerge should keep only the last conflicting class
    const result = cn("text-red-500", "text-blue-500");
    expect(result).toBe("text-blue-500");
  });

  it("should handle padding conflicts", () => {
    const result = cn("p-4", "p-8");
    expect(result).toBe("p-8");
  });

  it("should handle margin conflicts", () => {
    const result = cn("m-2", "m-4");
    expect(result).toBe("m-4");
  });

  it("should merge non-conflicting classes", () => {
    const result = cn("text-red-500", "p-4", "bg-blue-500");
    expect(result).toBe("text-red-500 p-4 bg-blue-500");
  });

  it("should handle conditional classes with clsx", () => {
    const result = cn("base-class", { "active-class": true, "inactive-class": false });
    expect(result).toBe("base-class active-class");
  });

  it("should handle undefined and null values", () => {
    const result = cn("text-red-500", undefined, null, "bg-blue-500");
    expect(result).toBe("text-red-500 bg-blue-500");
  });

  it("should handle empty strings", () => {
    const result = cn("text-red-500", "", "bg-blue-500");
    expect(result).toBe("text-red-500 bg-blue-500");
  });

  it("should handle array of classes", () => {
    const result = cn(["text-red-500", "bg-blue-500"], "p-4");
    expect(result).toBe("text-red-500 bg-blue-500 p-4");
  });

  it("should handle empty input", () => {
    expect(cn()).toBe("");
  });

  it("should handle only undefined and null", () => {
    expect(cn(undefined, null)).toBe("");
  });

  it("should merge responsive classes", () => {
    const result = cn("text-sm", "md:text-base", "lg:text-lg");
    expect(result).toBe("text-sm md:text-base lg:text-lg");
  });

  it("should handle hover and focus states", () => {
    const result = cn("hover:bg-blue-500", "focus:bg-red-500");
    expect(result).toBe("hover:bg-blue-500 focus:bg-red-500");
  });

  it("should merge complex conditional objects", () => {
    const isActive = true;
    const isDisabled = false;
    const result = cn(
      "base",
      {
        "bg-blue-500": isActive,
        "bg-gray-300": isDisabled,
      },
      "p-4"
    );
    expect(result).toBe("base bg-blue-500 p-4");
  });

  it("should handle width conflicts", () => {
    const result = cn("w-full", "w-1/2");
    expect(result).toBe("w-1/2");
  });

  it("should handle height conflicts", () => {
    const result = cn("h-screen", "h-full");
    expect(result).toBe("h-full");
  });

  it("should preserve dark mode variants", () => {
    const result = cn("bg-white", "dark:bg-black");
    expect(result).toBe("bg-white dark:bg-black");
  });

  it("should handle arbitrary values", () => {
    const result = cn("w-[123px]", "h-[456px]");
    expect(result).toBe("w-[123px] h-[456px]");
  });

  it("should handle border conflicts", () => {
    const result = cn("border-2", "border-4");
    expect(result).toBe("border-4");
  });

  it("should handle rounded conflicts", () => {
    const result = cn("rounded-sm", "rounded-lg");
    expect(result).toBe("rounded-lg");
  });

  it("should merge classes from multiple sources", () => {
    const baseClasses = "flex items-center";
    const conditionalClasses = cn("justify-between", { "gap-4": true });
    const result = cn(baseClasses, conditionalClasses, "p-4");
    expect(result).toBe("flex items-center justify-between gap-4 p-4");
  });
});

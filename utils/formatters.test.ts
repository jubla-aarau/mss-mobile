import { describe, expect, test } from "@jest/globals";
import { formatCabinets } from "./formatters";

describe("formatCabinets (TA 5: Unittests)", () => {
  test("should return comma-separated cabinets", () => {
    const input = { "Schrank 1": true, "Schrank 2": true };
    const result = formatCabinets(input);
    expect(result).toBe("Schrank 1, Schrank 2");
  });

  test("should return '-' when input is empty or null", () => {
    expect(formatCabinets({})).toBe("-");
    expect(formatCabinets(null)).toBe("-");
  });
});

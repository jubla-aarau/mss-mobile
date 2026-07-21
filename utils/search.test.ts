import { describe, expect, test } from "@jest/globals";
import { limitSearchHistory } from "./search";

describe("TA 7: TDD Search History", () => {
  test("should limit search history to maximum 5 items without duplicates", () => {
    const existingHistory = ["Hammer", "Seil", "Zelt", "Lampe", "Kompass"];
    const result = limitSearchHistory(existingHistory, "Säge");

    expect(result.length).toBe(5);
    expect(result[0]).toBe("Säge");
  });
});

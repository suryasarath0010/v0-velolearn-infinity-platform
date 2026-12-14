import { expect, test } from "@playwright/test";
import { calculateAiCharacterUnits } from "../lib/entitlements/policy";

test.describe("AI monthly character allowance units", () => {
  test("charges input and output characters together", () => {
    expect(calculateAiCharacterUnits(12_500, 7_500)).toBe(20_000);
  });

  test("accepts zero usage for an empty side of a calculation", () => {
    expect(calculateAiCharacterUnits(0, 0)).toBe(0);
    expect(calculateAiCharacterUnits(10, 0)).toBe(10);
  });

  test("rejects negative, fractional and unsafe usage values", () => {
    expect(() => calculateAiCharacterUnits(-1, 5)).toThrow();
    expect(() => calculateAiCharacterUnits(1, 2.5)).toThrow();
    expect(() => calculateAiCharacterUnits(Number.MAX_SAFE_INTEGER + 1, 0)).toThrow();
  });
});

import { expect, test } from "@playwright/test";
import { parseBenchmarkRoleRateLimitDetails } from "../lib/ai/benchmark-role-rate-limit";

test.describe("benchmark role database rate-limit error mapping", () => {
  test("extracts a bounded Retry-After value from the PostgREST 429 detail", () => {
    expect(parseBenchmarkRoleRateLimitDetails(JSON.stringify({
      status: 429,
      headers: { "Retry-After": "3540" },
    }))).toEqual({ retryAfterSeconds: "3540" });
  });

  test("uses a safe fallback when the 429 detail has no valid header", () => {
    expect(parseBenchmarkRoleRateLimitDetails(JSON.stringify({
      status: 429,
      headers: { "Retry-After": "not-a-number" },
    }))).toEqual({ retryAfterSeconds: "3600" });
    expect(parseBenchmarkRoleRateLimitDetails(JSON.stringify({ status: 429 }))).toEqual({
      retryAfterSeconds: "3600",
    });
  });

  test("does not map unrelated or malformed PostgREST errors to rate limits", () => {
    expect(parseBenchmarkRoleRateLimitDetails(JSON.stringify({ status: 403 }))).toBeNull();
    expect(parseBenchmarkRoleRateLimitDetails("not-json")).toBeNull();
    expect(parseBenchmarkRoleRateLimitDetails(null)).toBeNull();
    expect(parseBenchmarkRoleRateLimitDetails("x".repeat(4097))).toBeNull();
  });
});

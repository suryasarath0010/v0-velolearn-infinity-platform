import { test, expect } from "@playwright/test";
import {
  isAllowedRequestOrigin,
} from "../lib/auth/origin";
import { consumeSharedRateLimit } from "../lib/security/rate-limit";

test.describe("authentication origin allowlist", () => {
  test("allows exact same-origin values", () => {
    expect(
      isAllowedRequestOrigin(
        "https://velolearn.example",
        "https://velolearn.example",
      ),
    ).toBe(true);
  });

  test("rejects cross-origin, malformed, and scheme-less values", () => {
    for (const origin of [
      "https://evil.example",
      "http://velolearn.example",
      "null",
      "//velolearn.example",
      "not a url",
      null,
    ]) {
      expect(
        isAllowedRequestOrigin(origin, "https://velolearn.example"),
      ).toBe(false);
    }
  });
});

test.describe("shared rate limiter", () => {
  test("allows when the shared RPC approves", async () => {
    const result = await consumeSharedRateLimit(
      "test:user",
      10,
      60,
      {
        async rpc() {
          return {
            data: { allowed: true, remaining: 9, retry_after_seconds: 0 },
            error: null,
          };
        },
      },
    );
    expect(result).toEqual({
      allowed: true,
      remaining: 9,
      retryAfterSeconds: 0,
    });
  });

  test("returns 429-style limited response from shared RPC", async () => {
    const result = await consumeSharedRateLimit(
      "test:user",
      10,
      60,
      {
        async rpc() {
          return {
            data: { allowed: false, remaining: 0, retry_after_seconds: 42 },
            error: null,
          };
        },
      },
    );
    expect(result.allowed).toBe(false);
    if (!result.allowed) {
      expect(result.reason).toBe("limited");
      expect(result.retryAfterSeconds).toBe(42);
    }
  });

  test("fails closed when the shared RPC is unavailable", async () => {
    const result = await consumeSharedRateLimit(
      "test:user",
      10,
      60,
      {
        async rpc() {
          return { data: null, error: new Error("missing RPC") };
        },
      },
    );
    expect(result.allowed).toBe(false);
    if (!result.allowed) expect(result.reason).toBe("unavailable");
  });
});

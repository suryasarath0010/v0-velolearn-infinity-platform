import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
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

  test("handles concurrent approvals deterministically", async () => {
    let remaining = 10;
    const results = await Promise.all(
      Array.from({ length: 10 }, () =>
        consumeSharedRateLimit("test:concurrent", 10, 60, {
          async rpc() {
            remaining -= 1;
            return {
              data: {
                allowed: remaining >= 0,
                remaining: Math.max(remaining, 0),
                retry_after_seconds: 0,
              },
              error: null,
            };
          },
        }),
      ),
    );
    expect(results.filter((result) => result.allowed)).toHaveLength(10);
  });
});

test.describe("rate-limit migration", () => {
  test("revokes browser-role execute and grants only service_role", () => {
    const migration = readFileSync(
      "supabase/migrations/20261213120000_security_rate_limits.sql",
      "utf8",
    );
    expect(migration).toContain("enable row level security");
    expect(migration).toContain("revoke all on table");
    expect(migration).toContain(
      "revoke execute on function public.consume_security_rate_limit(text, integer, integer) from public, anon, authenticated",
    );
    expect(migration).toContain(
      "grant execute on function public.consume_security_rate_limit(text, integer, integer) to service_role",
    );
  });

  test("validates bucket, limit, window, cleanup, and atomic upsert", () => {
    const migration = readFileSync(
      "supabase/migrations/20261213120000_security_rate_limits.sql",
      "utf8",
    );
    expect(migration).toContain("on conflict (bucket_key)");
    expect(migration).toContain("delete from public.security_rate_limits");
    expect(migration).toContain("p_limit > 1000");
    expect(migration).toContain("p_window_seconds > 86400");
    expect(migration).toContain("^(neural-engine|account-delete)");
  });
});

test.describe("security headers", () => {
  test("includes the configured Supabase origin in CSP", async () => {
    const original = process.env.NEXT_PUBLIC_SUPABASE_URL;
    process.env.NEXT_PUBLIC_SUPABASE_URL =
      "http://localhost:54321";
    const nextConfig = (await import("../next.config.mjs")).default;
    if (!nextConfig.headers) {
      throw new Error("Next.js headers configuration is missing");
    }
    const headers = await nextConfig.headers();
    const policy = headers[0].headers.find(
      (header: { key: string }) =>
        header.key === "Content-Security-Policy",
    )?.value as string;

    expect(policy).toContain("http://localhost:54321");
    expect(policy).toContain("ws://localhost:54321");
    expect(policy).toContain("frame-ancestors 'none'");

    if (original === undefined) {
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    } else {
      process.env.NEXT_PUBLIC_SUPABASE_URL = original;
    }
  });
});

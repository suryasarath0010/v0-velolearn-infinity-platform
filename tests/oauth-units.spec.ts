import { test, expect } from "@playwright/test";
import { classifyOAuthError } from "../lib/auth/oauth-errors";
import { enabledOAuthProviders } from "../lib/supabase/config";

test.describe("classifyOAuthError", () => {
  const classify = (q: string) => classifyOAuthError(new URLSearchParams(q));
  test("no error means null", () => expect(classify("code=abc")).toBeNull());
  test("access_denied is a cancellation", () => {
    expect(classify("error=access_denied")).toBe("oauth_cancelled");
    expect(classify("error_code=access_denied")).toBe("oauth_cancelled");
  });
  test("email problems", () => {
    expect(classify("error=x&error_code=provider_email_needs_verification")).toBe("oauth_email");
    expect(classify("error=x&error_code=email_not_found")).toBe("oauth_email");
    expect(classify("error=x&error_description=Error+getting+user+email")).toBe("oauth_email");
  });
  test("everything else is a generic failure", () => {
    expect(classify("error=server_error")).toBe("oauth_failed");
    expect(classify("error=unexpected&error_description=who+knows")).toBe("oauth_failed");
  });
});

test.describe("enabledOAuthProviders", () => {
  const original = process.env.NEXT_PUBLIC_AUTH_PROVIDERS;
  test.afterEach(() => {
    if (original === undefined) delete process.env.NEXT_PUBLIC_AUTH_PROVIDERS;
    else process.env.NEXT_PUBLIC_AUTH_PROVIDERS = original;
  });
  const parse = (v: string | undefined) => {
    if (v === undefined) delete process.env.NEXT_PUBLIC_AUTH_PROVIDERS;
    else process.env.NEXT_PUBLIC_AUTH_PROVIDERS = v;
    return enabledOAuthProviders();
  };
  test("empty or missing means none", () => {
    expect(parse(undefined)).toEqual([]);
    expect(parse("")).toEqual([]);
  });
  test("parses, trims and lowercases", () => {
    expect(parse(" Google , GITHUB ")).toEqual(["google", "github"]);
    expect(parse("apple")).toEqual(["apple"]);
  });
  test("ignores unknown providers", () => {
    expect(parse("facebook,google,twitter")).toEqual(["google"]);
  });
});

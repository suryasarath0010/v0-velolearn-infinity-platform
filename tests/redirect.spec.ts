import { test, expect } from "@playwright/test";
import { safeNext } from "../lib/auth/redirect";

test.describe("safeNext (open-redirect protection)", () => {
  test("allows normal in-site paths", () => {
    expect(safeNext("/dashboard")).toBe("/dashboard");
    expect(safeNext("/account?tab=1")).toBe("/account?tab=1");
  });

  for (const bad of [
    "//evil.com",
    "https://evil.com",
    "http://evil.com/x",
    "/\\evil.com",
    "\\\\evil.com",
    "javascript:alert(1)",
    "dashboard",
    "",
    "/a\nb",
    "/" + "a".repeat(600),
  ]) {
    test(`rejects ${JSON.stringify(bad).slice(0, 40)}`, () => {
      expect(safeNext(bad)).toBe("/dashboard");
    });
  }

  test("rejects non-strings and uses the fallback", () => {
    expect(safeNext(undefined)).toBe("/dashboard");
    expect(safeNext(["/x"], "/home")).toBe("/home");
  });
});

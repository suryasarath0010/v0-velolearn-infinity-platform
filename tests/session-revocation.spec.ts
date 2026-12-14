import { test, expect } from "@playwright/test";
import { passwordChangeSuccessMessage } from "../lib/auth/session-revocation";

test.describe("password-change session revocation messaging", () => {
  test("confirms other sessions were revoked only after a successful response", () => {
    expect(passwordChangeSuccessMessage(true)).toBe(
      "Your password was changed, and other sessions were signed out.",
    );
  });

  test("warns when revocation could not be confirmed", () => {
    const message = passwordChangeSuccessMessage(false);
    expect(message).toContain("Your password was changed");
    expect(message).toContain("couldn't confirm");
    expect(message).toContain("other devices");
    expect(message).not.toContain("other sessions were signed out");
  });
});

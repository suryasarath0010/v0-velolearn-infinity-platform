import { test, expect } from "@playwright/test";

// These run against a build with NO Supabase keys: every account screen must
// say so honestly and nothing may pretend to sign anyone in.

test.describe("accounts not configured", () => {
  test("login: honest notice, validation, no fake success, no social buttons", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByTestId("auth-not-configured")).toBeVisible();
    await expect(page.getByRole("button", { name: /Continue with/ })).toHaveCount(0);

    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByText("Enter your email address.")).toBeVisible();
    await expect(page.getByText("Enter your password.")).toBeVisible();

    await page.getByLabel("Email address").fill("learner@example.com");
    await page.getByLabel("Password", { exact: true }).fill("a-long-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByTestId("auth-status")).toContainText("aren't set up");
    await expect(page).toHaveURL(/\/login/);
  });

  test("signup: validates password rules and matching", async ({ page }) => {
    await page.goto("/signup");
    await page.getByLabel("Email address").fill("not-an-email");
    await page.getByLabel("Password", { exact: true }).fill("short");
    await page.getByLabel("Confirm password", { exact: true }).fill("different");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByText("Enter a valid email address.")).toBeVisible();
    await expect(page.getByText(/at least 8 characters/)).toBeVisible();
    await expect(page.getByText("Passwords do not match.")).toBeVisible();
  });

  test("password show/hide toggle works", async ({ page }) => {
    await page.goto("/login");
    const field = page.getByLabel("Password", { exact: true });
    await expect(field).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "Show password" }).click();
    await expect(field).toHaveAttribute("type", "text");
  });

  test("forgot password: says nothing is sent when accounts are off", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("link", { name: "Forgot password?" }).click();
    await expect(page).toHaveURL(/forgot-password/);
    await page.getByLabel("Email address").fill("learner@example.com");
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(page.getByTestId("auth-status")).toContainText("aren't set up");
  });

  test("reset password: invalid without a link", async ({ page }) => {
    await page.goto("/reset-password");
    await expect(page.getByTestId("reset-invalid")).toBeVisible();
  });

  test("verify email page renders a resend form", async ({ page }) => {
    await page.goto("/verify-email");
    await expect(page.getByRole("heading", { name: "Check your inbox" })).toBeVisible();
    await page.getByLabel(/Send it again to/).fill("learner@example.com");
    await page.getByRole("button", { name: "Resend verification email" }).click();
    await expect(page.getByTestId("auth-status")).toContainText("aren't set up");
  });

  test("account page is honest when accounts are off", async ({ page }) => {
    await page.goto("/account");
    await expect(page.getByTestId("account-not-configured")).toBeVisible();
    const text = await page.locator("body").innerText();
    expect(text).not.toContain("learner@example.com");
  });

  test("dashboard sidebar says accounts aren't set up", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/dashboard");
    await expect(page.getByText(/Accounts aren't set up on this deployment/).first()).toBeVisible();
  });

  test("auth link handler fails safely without keys", async ({ page }) => {
    await page.goto("/auth/confirm?token_hash=abc&type=email&next=//evil.com");
    await expect(page).toHaveURL(/\/login\?error=not_configured/);
    await expect(page.getByRole("alert").first()).toContainText("aren't set up");
  });

  test("delete-account API refuses when accounts are off", async ({ request }) => {
    const res = await request.post("/api/account/delete", { data: { confirm: "DELETE" } });
    expect(res.status()).toBe(501);
  });

  test("mobile: auth screens don't scroll sideways", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ["/login", "/signup", "/forgot-password", "/verify-email", "/account"]) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
});

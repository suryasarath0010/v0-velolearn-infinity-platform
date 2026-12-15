import { test, expect } from "@playwright/test";

test("new learner can move through welcome, role and education profile", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "unconfigured", "The configured project correctly requires an authenticated user.");

  await page.goto("/onboarding");
  await expect(page.getByRole("heading", { name: /welcome to velolearn/i })).toBeVisible();

  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "What best describes you?" })).toBeVisible();

  const schoolOption = page.getByRole("button", { name: /school student/i });
  await schoolOption.click();
  await expect(schoolOption).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByRole("heading", { name: /education profile/i })).toBeVisible();
  await expect(page.getByLabel("Country or region")).toBeVisible();
  await page.getByLabel("Country or region").selectOption("India");
  await page.getByLabel("Education system or curriculum").selectOption("CBSE");
  await page.getByLabel("Grade, year or qualification").selectOption("Class 10");
  await page.getByRole("button", { name: /Mathematics/ }).click();

  await page.getByRole("button", { name: /Continue to VeloLearn/ }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("onboarding page redirects signed-out visitors when authentication is configured", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "configured", "This check applies to the configured-auth project.");

  await page.goto("/onboarding");
  await expect(page).toHaveURL(/\/login\?next=%2Fonboarding/);
});

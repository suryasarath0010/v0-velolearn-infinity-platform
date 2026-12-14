import { test, expect } from "@playwright/test";

// These run against a build where auth is switched on but the sign-in service
// is unreachable (fake address). They prove the gates fail CLOSED: nobody gets
// into protected pages or APIs without a verified session.
// They do NOT test real sign-in, which needs real Supabase keys.

test.describe("auth switched on, service unreachable", () => {
  test("production security headers are present", async ({ request }) => {
    const res = await request.get("/");
    expect(res.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(res.headers()["x-content-type-options"]).toBe("nosniff");
    expect(res.headers()["x-frame-options"]).toBe("DENY");
    expect(res.headers()["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  });

  test("dashboard redirects signed-out visitors to login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
  });

  test("account page redirects signed-out visitors to login", async ({ page }) => {
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login\?next=%2Faccount/);
  });

  test("monthly usage API requires sign-in", async ({ request }) => {
    const res = await request.get("/api/entitlements/usage");
    expect(res.status()).toBe(401);
    expect(res.headers()["cache-control"]).toContain("no-store");
  });

  test("benchmark role management API enforces same-origin, strict input and authentication", async ({ request, baseURL }) => {
    const payload = {
      operation: "grant",
      targetUserId: "b1000000-0000-4000-8000-000000000002",
      role: "reviewer",
      datasetId: "claim-eval-demo",
      assignmentId: null,
      reason: "Approved synthetic dataset reviewer",
    };

    const invalidOrigin = await request.post("/api/benchmark/roles", {
      data: payload,
      headers: { Origin: "null" },
    });
    expect(invalidOrigin.status()).toBe(403);

    const crossOrigin = await request.post("/api/benchmark/roles", {
      data: payload,
      headers: { Origin: "https://evil.example" },
    });
    expect(crossOrigin.status()).toBe(403);

    const extraRole = await request.post("/api/benchmark/roles", {
      data: { ...payload, isAdmin: true },
      headers: { Origin: baseURL! },
    });
    expect(extraRole.status()).toBe(400);

    const malformedGrant = await request.post("/api/benchmark/roles", {
      data: { ...payload, assignmentId: "b1000000-0000-4000-8000-000000000003" },
      headers: { Origin: baseURL! },
    });
    expect(malformedGrant.status()).toBe(400);

    const valid = await request.post("/api/benchmark/roles", {
      data: payload,
      headers: { Origin: baseURL! },
    });
    expect(valid.status()).toBe(401);
    expect(valid.headers()["cache-control"]).toContain("no-store");
  });

  test("PDF API requires sign-in", async ({ request }) => {
    const res = await request.post("/api/neural-engine", {
      multipart: {
        source: "pdf",
        file: { name: "a.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4") },
      },
    });
    expect(res.status()).toBe(401);
  });

  test("delete-account API requires sign-in and same-site origin", async ({ request, baseURL }) => {
    const noOrigin = await request.post("/api/account/delete", { data: { confirm: "DELETE" } });
    expect([401, 403]).toContain(noOrigin.status());
    const malformed = await request.post("/api/account/delete", {
      data: { confirm: "DELETE" },
      headers: { Origin: "null" },
    });
    expect([401, 403]).toContain(malformed.status());
    const crossOrigin = await request.post("/api/account/delete", {
      data: { confirm: "DELETE" },
      headers: { Origin: "https://evil.example" },
    });
    expect([401, 403]).toContain(crossOrigin.status());
    const res = await request.post("/api/account/delete", {
      data: { confirm: "DELETE" },
      headers: { Origin: baseURL! },
    });
    expect(res.status()).toBe(401);
  });

  test("email link with a bad token never redirects off-site", async ({ page, baseURL }) => {
    await page.goto("/auth/confirm?token_hash=bad&type=email&next=//evil.com");
    await expect(page).toHaveURL(/\/login\?error=link_invalid/);
    expect(new URL(page.url()).origin).toBe(new URL(baseURL!).origin);
  });

  test("all three configured social providers are offered", async ({ page }) => {
    await page.goto("/login");
    for (const provider of ["Google", "GitHub", "Apple"]) {
      await expect(page.getByRole("button", { name: `Continue with ${provider}` })).toBeVisible();
    }
    await expect(page.getByTestId("auth-not-configured")).toHaveCount(0);
  });

  test("unreachable service gives a clear message, not a fake success", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("learner@example.com");
    await page.getByLabel("Password", { exact: true }).fill("a-long-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByTestId("auth-status")).toContainText("couldn't reach", { timeout: 15_000 });
    await expect(page).toHaveURL(/\/login/);
  });

  test("reset link without a session is invalid", async ({ page }) => {
    await page.goto("/reset-password");
    await expect(page.getByTestId("reset-invalid")).toContainText("invalid or has expired", {
      timeout: 15_000,
    });
  });
});

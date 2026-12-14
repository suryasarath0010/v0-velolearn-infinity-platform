import { test, expect } from "@playwright/test";

// Runs against the build with auth switched on and the service at a fake
// address. It checks what OUR code sends to the provider flow and how it reacts
// when the provider sends people back. It does not complete a real Google,
// GitHub or Apple sign-in (that needs real provider credentials).

const FAKE_SUPABASE = "http://127.0.0.1:9";

test.describe("starting a social sign-in", () => {
  for (const [label, provider] of [
    ["Google", "google"],
    ["GitHub", "github"],
    ["Apple", "apple"],
  ] as const) {
    test(`${label}: sends a PKCE request with a safe return address`, async ({ page, baseURL }) => {
      let authorizeUrl: URL | null = null;
      await page.route(`${FAKE_SUPABASE}/**`, (route) => {
        authorizeUrl = new URL(route.request().url());
        return route.fulfill({ status: 200, contentType: "text/html", body: "stub provider page" });
      });

      await page.goto("/login");
      await page.getByRole("button", { name: `Continue with ${label}` }).click();
      await expect.poll(() => authorizeUrl?.pathname).toBe("/auth/v1/authorize");

      const url = authorizeUrl!;
      expect(url.searchParams.get("provider")).toBe(provider);
      // PKCE: the browser sent a code challenge, never a long-lived token.
      expect(url.searchParams.get("code_challenge")).toBeTruthy();
      expect(url.searchParams.get("code_challenge_method")).toMatch(/s256/i);
      // Returns to OUR callback on OUR origin, carrying a safe next path.
      const back = new URL(url.searchParams.get("redirect_to")!);
      expect(back.origin).toBe(new URL(baseURL!).origin);
      expect(back.pathname).toBe("/auth/callback");
      expect(back.searchParams.get("next")).toBe("/dashboard");
      if (provider === "google") expect(url.searchParams.get("prompt")).toBe("select_account");
    });
  }

  test("a hostile next= value is replaced before it is sent to the provider", async ({ page }) => {
    let authorizeUrl: URL | null = null;
    await page.route(`${FAKE_SUPABASE}/**`, (route) => {
      authorizeUrl = new URL(route.request().url());
      return route.fulfill({ status: 200, body: "stub" });
    });
    await page.goto("/login?next=//evil.example");
    await page.getByRole("button", { name: "Continue with GitHub" }).click();
    await expect.poll(() => authorizeUrl?.pathname).toBe("/auth/v1/authorize");
    const back = new URL(authorizeUrl!.searchParams.get("redirect_to")!);
    expect(back.searchParams.get("next")).toBe("/dashboard");
  });

  test("a legitimate next= path is kept", async ({ page }) => {
    let authorizeUrl: URL | null = null;
    await page.route(`${FAKE_SUPABASE}/**`, (route) => {
      authorizeUrl = new URL(route.request().url());
      return route.fulfill({ status: 200, body: "stub" });
    });
    await page.goto("/login?next=%2Faccount");
    await page.getByRole("button", { name: "Continue with Google" }).click();
    await expect.poll(() => authorizeUrl?.pathname).toBe("/auth/v1/authorize");
    const back = new URL(authorizeUrl!.searchParams.get("redirect_to")!);
    expect(back.searchParams.get("next")).toBe("/account");
  });

  test("Back from the provider page leaves the buttons usable", async ({ page }) => {
    await page.route(`${FAKE_SUPABASE}/**`, (route) =>
      route.fulfill({ status: 200, contentType: "text/html", body: "stub provider page" }),
    );
    await page.goto("/login");
    await page.getByRole("button", { name: "Continue with Google" }).click();
    await expect(page.getByText("stub provider page")).toBeVisible();
    await page.goBack();
    await expect(page.getByRole("button", { name: "Continue with Google" })).toBeEnabled();
  });
});

test.describe("provider sends the person back with a problem", () => {
  const cases: [string, string, RegExp][] = [
    ["cancelled", "error=access_denied&error_description=User+denied", /cancelled/i],
    ["no verified email", "error=server_error&error_code=provider_email_needs_verification", /verified email/i],
    ["email missing in description", "error=server_error&error_description=Error+getting+user+email", /verified email/i],
    ["anything else", "error=server_error&error_description=boom", /couldn't sign you in/i],
  ];
  for (const [name, query, message] of cases) {
    test(name, async ({ page }) => {
      await page.goto(`/auth/callback?${query}`);
      await expect(page).toHaveURL(/\/login\?error=oauth_/);
      await expect(page.getByRole("alert").first()).toContainText(message);
      // Never echo the provider's raw text back to the page.
      expect(await page.locator("body").innerText()).not.toContain("boom");
    });
  }

  test("a forged code is rejected, never signs anyone in", async ({ page }) => {
    await page.goto("/auth/callback?code=forged-code&next=/dashboard");
    await expect(page).toHaveURL(/\/login\?error=link_invalid/);
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
  });

  test("callback never redirects off-site even with a hostile next", async ({ page, baseURL }) => {
    await page.goto("/auth/callback?code=forged&next=https://evil.example/x");
    expect(new URL(page.url()).origin).toBe(new URL(baseURL!).origin);
  });
});

test.describe("public address handling behind a proxy or Codespaces", () => {
  test("ignores a forged forwarded host", async ({ request, baseURL }) => {
    const res = await request.get("/auth/callback?error=access_denied", {
      maxRedirects: 0,
      headers: { "x-forwarded-host": "learn.example.com", "x-forwarded-proto": "https" },
    });
    expect(res.status()).toBe(307);
    expect(new URL(res.headers()["location"]).origin).toBe(new URL(baseURL!).origin);
  });

  test("ignores a malformed forwarded host", async ({ request, baseURL }) => {
    const res = await request.get("/auth/callback?error=access_denied", {
      maxRedirects: 0,
      headers: { "x-forwarded-host": "evil.example/path?x=", "x-forwarded-proto": "https" },
    });
    // The attacker-chosen host must never be used; we stay on our own host.
    const location = new URL(res.headers()["location"]);
    expect(location.host).toBe(new URL(baseURL!).host);
    expect(location.pathname).toBe("/login");
  });
});

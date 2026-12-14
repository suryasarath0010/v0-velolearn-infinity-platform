import { defineConfig } from "@playwright/test";

// PLAYWRIGHT_CHROMIUM_EXECUTABLE is optional: it lets a machine use an
// already-installed Chromium instead of downloading one.
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined;

// Server 1: how the site behaves with NO Supabase keys (accounts not set up).
const unconfiguredEnv = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  NEXT_PUBLIC_AUTH_PROVIDERS: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
};

// Server 2: auth switched on, pointing at an address where nothing is
// listening. These are obviously fake placeholder values, not credentials.
// It proves protected pages fail closed and the configured OAuth buttons
// generate safe PKCE requests for all three supported providers.
const configuredEnv = {
  NEXT_DIST_DIR: ".next-auth",
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:9",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "fake-anon-key-for-tests-only",
  NEXT_PUBLIC_AUTH_PROVIDERS: "google,github,apple",
  NEXT_PUBLIC_APP_URL: "http://localhost:3101",
  APP_URL: "http://localhost:3101",
  SUPABASE_SERVICE_ROLE_KEY: "",
};

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  retries: 0,
  reporter: [["list"]],
  use: { launchOptions: { executablePath } },
  projects: [
    {
      name: "unconfigured",
      testIgnore: /(auth-configured|oauth-flow)\.spec\.ts/,
      use: { baseURL: "http://localhost:3100" },
    },
    {
      name: "configured",
      testMatch: /(auth-configured|oauth-flow)\.spec\.ts/,
      use: { baseURL: "http://localhost:3101" },
    },
  ],
  webServer: [
    {
      command: "pnpm build && pnpm start -p 3100",
      url: "http://localhost:3100",
      reuseExistingServer: true,
      timeout: 300_000,
      env: unconfiguredEnv,
    },
    {
      command: "pnpm exec next build && pnpm exec next start -p 3101",
      url: "http://localhost:3101/login",
      reuseExistingServer: true,
      timeout: 300_000,
      env: configuredEnv,
    },
  ],
});

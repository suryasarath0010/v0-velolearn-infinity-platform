import { test, expect } from "@playwright/test";
import { execFile } from "node:child_process";
import { createServer, type Server } from "node:http";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const script = path.join(__dirname, "..", "scripts", "check-env.mjs");

// Obviously fake values. They exist only to prove the checker never prints keys.
const FAKE_PUBLIC = "sb_publishable_FAKEPUBLICKEYFORTESTS000";
const FAKE_SECRET = "sb_secret_FAKESECRETKEYFORTESTS000";

let server: Server;
let base = "";
let settings: object = {};

test.beforeAll(async () => {
  server = createServer((req, res) => {
    if (req.url === "/auth/v1/settings" && req.headers.apikey === FAKE_PUBLIC) {
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify(settings));
    } else {
      res.statusCode = 401;
      res.end("{}");
    }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const addr = server.address();
  base = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}`;
});
test.afterAll(() => server.close());

async function check(files: Record<string, string>, args: string[] = []) {
  const dir = mkdtempSync(path.join(tmpdir(), "velolearn-env-"));
  for (const [name, body] of Object.entries(files)) writeFileSync(path.join(dir, name), body);
  const cleanEnv = { PATH: process.env.PATH ?? "", HOME: dir, NODE_ENV: "test" } as NodeJS.ProcessEnv;
  try {
    const { stdout } = await run("node", [script, ...args], { cwd: dir, env: cleanEnv });
    return { code: 0, out: stdout };
  } catch (e) {
    const err = e as { code?: number; stdout?: string };
    return { code: err.code ?? 1, out: err.stdout ?? "" };
  }
}

test("healthy setup passes and never prints keys or the full address", async () => {
  settings = { external: { email: true, google: true, github: false, apple: false }, mailer_autoconfirm: false };
  const { code, out } = await check({
    ".env.local": `NEXT_PUBLIC_SUPABASE_URL=${base}\nNEXT_PUBLIC_SUPABASE_ANON_KEY=${FAKE_PUBLIC}\nNEXT_PUBLIC_AUTH_PROVIDERS=google\n`,
  });
  expect(out).toContain("Supabase project is reachable");
  expect(out).toContain("google: enabled in Supabase");
  expect(out).toContain("Email confirmation is ON");
  expect(out).not.toContain(FAKE_PUBLIC);
  expect(out).not.toContain(base);
  expect(code).toBe(0);
});

test("a secret key in the public variable is an error and is not printed", async () => {
  const { code, out } = await check(
    { ".env.local": `NEXT_PUBLIC_SUPABASE_URL=${base}\nNEXT_PUBLIC_SUPABASE_ANON_KEY=${FAKE_SECRET}\n` },
    ["--offline"],
  );
  expect(out).toContain("holds a SECRET key");
  expect(out).not.toContain(FAKE_SECRET);
  expect(code).toBe(1);
});

test("a secret-looking public variable NAME is an error", async () => {
  const { code, out } = await check(
    { ".env.local": `NEXT_PUBLIC_SUPABASE_URL=${base}\nNEXT_PUBLIC_SUPABASE_ANON_KEY=${FAKE_PUBLIC}\nNEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY=whatever\n` },
    ["--offline"],
  );
  expect(out).toContain("secret-looking NAME");
  expect(out).not.toContain("whatever");
  expect(code).toBe(1);
});

test("a listed provider that Supabase has not enabled is an error", async () => {
  settings = { external: { email: true, google: false, github: false, apple: false }, mailer_autoconfirm: false };
  const { code, out } = await check({
    ".env.local": `NEXT_PUBLIC_SUPABASE_URL=${base}\nNEXT_PUBLIC_SUPABASE_ANON_KEY=${FAKE_PUBLIC}\nNEXT_PUBLIC_AUTH_PROVIDERS=google\n`,
  });
  expect(out).toContain("google is listed in NEXT_PUBLIC_AUTH_PROVIDERS but not enabled in Supabase");
  expect(code).toBe(1);
});

test("email confirmation switched off is warned about", async () => {
  settings = { external: { email: true }, mailer_autoconfirm: true };
  const { out } = await check({
    ".env.local": `NEXT_PUBLIC_SUPABASE_URL=${base}\nNEXT_PUBLIC_SUPABASE_ANON_KEY=${FAKE_PUBLIC}\n`,
  });
  expect(out).toContain("Email confirmation is OFF");
});

test("the dashboard page address instead of the project URL is caught", async () => {
  const { code, out } = await check(
    { ".env.local": `NEXT_PUBLIC_SUPABASE_URL=https://supabase.com/dashboard/project/abc\nNEXT_PUBLIC_SUPABASE_ANON_KEY=${FAKE_PUBLIC}\n` },
    ["--offline"],
  );
  expect(out).toContain("dashboard page address");
  expect(code).toBe(1);
});

test("a wrong key is reported as a clear problem", async () => {
  const { code, out } = await check({
    ".env.local": `NEXT_PUBLIC_SUPABASE_URL=${base}\nNEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_WRONGKEY0000000000000\n`,
  });
  expect(out).toContain("status 401");
  expect(code).toBe(1);
});

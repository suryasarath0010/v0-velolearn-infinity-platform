#!/usr/bin/env node
// Checks your Supabase / sign-in settings WITHOUT printing any secret or key.
// It prints only names, OK / problem marks, and a masked address.
//
//   pnpm check:env            checks .env / .env.local, then asks Supabase
//   pnpm check:env --offline  skips the network check
//
// The online check calls Supabase's public settings endpoint with your public
// key, the same request the browser makes. It changes nothing.

import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const offline = process.argv.includes("--offline");
const cwd = process.cwd();

function parseEnvFile(path) {
  const out = {};
  if (!existsSync(path)) return out;
  for (const raw of readFileSync(path, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq < 1) continue;
    const key = line.slice(0, eq).replace(/^export\s+/, "").trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, "");
    }
    out[key] = value;
  }
  return out;
}

// Same order Next.js uses: .env, then .env.local; real environment variables win.
const fileEnv = { ...parseEnvFile(resolve(cwd, ".env")), ...parseEnvFile(resolve(cwd, ".env.local")) };
const env = { ...fileEnv, ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k in fileEnv || k.startsWith("NEXT_PUBLIC_") || k.startsWith("SUPABASE_"))) };

let errors = 0;
let warnings = 0;
const ok = (m) => console.log(`  OK     ${m}`);
const warn = (m) => (warnings++, console.log(`  WARN   ${m}`));
const bad = (m) => (errors++, console.log(`  ERROR  ${m}`));
const info = (m) => console.log(`  info   ${m}`);

function jwtRole(token) {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
    return typeof payload.role === "string" ? payload.role : "unknown";
  } catch {
    return null;
  }
}

function keyKind(value) {
  if (value.startsWith("sb_publishable_")) return "public";
  if (value.startsWith("sb_secret_")) return "secret";
  const role = jwtRole(value);
  if (role === "anon") return "public";
  if (role === "service_role") return "secret";
  return "unknown";
}

console.log("VeloLearn sign-in configuration check (no values are printed)\n");

// 1. Where settings came from
console.log("Files");
for (const f of [".env", ".env.local"]) {
  if (existsSync(resolve(cwd, f))) ok(`${f} found`);
  else info(`${f} not found`);
}
try {
  execFileSync("git", ["check-ignore", "-q", ".env.local"], { cwd, stdio: "ignore" });
  ok(".env.local is ignored by Git (it will not be committed)");
} catch {
  if (existsSync(resolve(cwd, ".env.local"))) {
    warn("Could not confirm .env.local is ignored by Git. Check .gitignore before committing.");
  } else {
    info("Skipped the Git-ignore check");
  }
}

// 2. Names that must never carry a secret
console.log("\nPublic variables must not hold secrets");
let publicLeak = false;
for (const [name, value] of Object.entries(env)) {
  if (!name.startsWith("NEXT_PUBLIC_")) continue;
  if (/SERVICE_ROLE|SECRET/i.test(name)) {
    bad(`${name} has a secret-looking NAME. Anything starting with NEXT_PUBLIC_ is sent to every visitor's browser. Rename it.`);
    publicLeak = true;
  } else if (value && keyKind(value) === "secret") {
    bad(`${name} holds a SECRET key. Remove it now and rotate that key in Supabase.`);
    publicLeak = true;
  }
}
if (!publicLeak) ok("No secret key found in any NEXT_PUBLIC_ variable");

// 3. Supabase URL + public key
console.log("\nSupabase project");
const url = env.NEXT_PUBLIC_SUPABASE_URL || "";
const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";
let urlOk = false;
if (!url) {
  bad("NEXT_PUBLIC_SUPABASE_URL is not set");
} else if (/supabase\.com\/dashboard/i.test(url)) {
  bad("NEXT_PUBLIC_SUPABASE_URL is the dashboard page address. Use the Project URL from Project Settings, API (looks like https://xxxx.supabase.co).");
} else if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url) && !/^http:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(url)) {
  warn("NEXT_PUBLIC_SUPABASE_URL does not look like https://<project>.supabase.co (fine for a custom domain).");
  urlOk = true;
} else {
  ok(`NEXT_PUBLIC_SUPABASE_URL is set (https://••••.${url.includes("supabase.co") ? "supabase.co" : "local"})`);
  urlOk = true;
}
let keyOk = false;
if (!anon) {
  bad("NEXT_PUBLIC_SUPABASE_ANON_KEY (the publishable key) is not set");
} else {
  const kind = keyKind(anon);
  if (kind === "secret") bad("The key in NEXT_PUBLIC_SUPABASE_ANON_KEY is a SECRET key. Use the publishable / anon key instead.");
  else if (kind === "public") {
    ok("Public key is set and is the publishable/anon kind");
    keyOk = true;
  } else {
    warn("Public key is set but its type could not be identified.");
    keyOk = true;
  }
}

// 4. Optional pieces
console.log("\nOptional settings");
const service = env.SUPABASE_SERVICE_ROLE_KEY || "";
if (!service) info("SUPABASE_SERVICE_ROLE_KEY not set: 'Delete my account' will say it is not enabled (this is fine for now)");
else if (keyKind(service) === "public") bad("SUPABASE_SERVICE_ROLE_KEY holds a PUBLIC key. It must be the secret/service_role key.");
else ok("SUPABASE_SERVICE_ROLE_KEY is set (server only)");

const wanted = (env.NEXT_PUBLIC_AUTH_PROVIDERS || "").split(",").map((p) => p.trim().toLowerCase()).filter(Boolean);
const known = ["google", "github", "apple"];
const unknown = wanted.filter((p) => !known.includes(p));
if (unknown.length) warn(`NEXT_PUBLIC_AUTH_PROVIDERS has names that are ignored: ${unknown.join(", ")}`);
const listed = wanted.filter((p) => known.includes(p));
if (listed.length) info(`Social buttons listed in NEXT_PUBLIC_AUTH_PROVIDERS: ${listed.join(", ")}`);
else info("No social buttons listed (only email sign-in will show)");

// 5. Ask Supabase what is switched on
console.log("\nWhat Supabase says is enabled");
if (offline) {
  info("Skipped (--offline)");
} else if (!urlOk || !keyOk) {
  info("Skipped until the URL and public key are fixed");
} else {
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/auth/v1/settings`, {
      headers: { apikey: anon },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      bad(`Supabase answered with status ${res.status}. The URL or key is probably wrong or the project is paused.`);
    } else {
      const s = await res.json();
      const external = s.external ?? {};
      ok("Supabase project is reachable and accepted the public key");
      info(`Email sign-in: ${external.email === false ? "OFF" : "on"}`);
      if (s.mailer_autoconfirm === true) warn("Email confirmation is OFF in Supabase. New accounts are not verified. Turn on 'Confirm email'.");
      else ok("Email confirmation is ON");
      if (s.disable_signup === true) warn("New sign-ups are disabled in Supabase.");
      for (const p of known) {
        const enabled = external[p] === true;
        info(`${p}: ${enabled ? "enabled in Supabase" : "not enabled in Supabase"}`);
        if (listed.includes(p) && !enabled) {
          bad(`${p} is listed in NEXT_PUBLIC_AUTH_PROVIDERS but not enabled in Supabase. Its button would fail. Remove it from the list or finish the setup.`);
        }
        if (!listed.includes(p) && enabled) {
          info(`${p} is enabled in Supabase but its button is hidden. Add it to NEXT_PUBLIC_AUTH_PROVIDERS once you have tested it.`);
        }
      }
    }
  } catch (e) {
    bad(`Could not reach Supabase (${e?.name === "TimeoutError" ? "timed out" : "network error"}).`);
  }
}

console.log(`\n${errors} problem(s), ${warnings} warning(s).`);
process.exit(errors > 0 ? 1 : 0);

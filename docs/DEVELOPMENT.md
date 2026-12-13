# VeloLearn: development guide

VeloLearn is a learning platform for everyone (students, teachers, professionals,
researchers and lifelong learners). Nothing here is tied to one country or
curriculum.

## What is real today, and what is not

| Area | Status |
|---|---|
| PDF text reading (`/api/neural-engine`) | Works. Reads text, page and word counts. |
| AI notes, summaries, questions | **Not connected.** `lib/neural-engine/ai.ts` is the single place to add a provider. |
| AI chat | **Prototype.** Interface works; replies are placeholders. Chats are saved only in the browser (local prototype data). |
| Accounts (Supabase Auth) | **Code is written and tested for its safety behaviour.** Real sign-in is **untested until Supabase keys exist** (see `AUTH_SETUP.md`). |
| Google / GitHub / Apple sign-in | Code, callback and error handling finished and tested up to the provider hand-off (PKCE request, safe return address, cancelled/no-email/forged-code handling). **No provider is configured, so no real round trip has been tested.** Buttons appear only for providers listed in `NEXT_PUBLIC_AUTH_PROVIDERS`. |
| Database tables / saved user data | **None yet.** See "Database" below. |
| Payments / plans | Not implemented. |

## Install and run

```bash
pnpm install          # this project uses pnpm only
pnpm dev              # http://localhost:3000
pnpm build            # type-checks; fails on type errors
pnpm lint
pnpm test:e2e         # browser tests (builds and starts two test servers)
pnpm check:env        # safely checks your Supabase settings (never prints keys)
```

The tests can reuse an installed Chromium: set `PLAYWRIGHT_CHROMIUM_EXECUTABLE`.
Without internet access to Google Fonts, set `NEXT_FONT_GOOGLE_MOCKED_RESPONSES`
to a local mock for builds (sandbox only).

## Architecture

- **Next.js 16 (App Router), React 19, TypeScript, Tailwind 4.**
- `app/`: pages and API routes. `components/`: UI. `lib/`: logic.
- **`proxy.ts`** (the Next.js 16 name for middleware): refreshes the login
  session and gates `/dashboard`, `/account` and the APIs. Pages and API routes
  re-check the user themselves (defence in depth).
- **`lib/supabase/`**: `config.ts` (env), `client.ts` (browser), `server.ts`
  (server components/routes), `proxy.ts` (session refresh), `admin.ts`
  (service-role key; `server-only`, can never be bundled for the browser).
- **`lib/auth/`**: `client.ts` is the adapter the screens call (a Supabase one,
  or an honest "not set up" one when keys are missing), `redirect.ts`
  (open-redirect protection), `handle-link.ts` (email and OAuth return links),
  `validation.ts`.
- **Neural Engine**: `components/intro/neural-engine.tsx` (UI) streams events
  from `app/api/neural-engine/route.ts`.

## Environment variables (names only)

| Name | Where | Secret? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel + Codespaces | No (public identifier) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Vercel + Codespaces | No (public; protected by RLS) |
| `NEXT_PUBLIC_AUTH_PROVIDERS` | Vercel + Codespaces | No. e.g. `google,github` |
| `SUPABASE_SERVICE_ROLE_KEY` | Vercel + Codespaces **secrets only** | **YES. Server only.** Used only to delete an account. |

Never commit `.env.local`. This repository is public. `.env.example` lists names only.

## API

### `POST /api/neural-engine` (multipart form)
Fields: `source=pdf`, `file`. Streams server-sent events: `stage`, `error`,
`complete`. Limits: PDF only, 4 MB, 300 pages, needs selectable text.
Errors: 400 bad upload, 401 not signed in (when accounts are on), 413 too large,
415 not a PDF, 501 other sources. `Cache-Control: no-store`.

### `POST /api/account/delete` (JSON `{ "confirm": "DELETE" }`)
Requires a signed-in user and a same-site `Origin`. Uses the server-only service
key to delete the user. Returns 501 when accounts or the service key are not set up.

### `GET /auth/confirm` and `GET /auth/callback`
Handle email links (`token_hash` + `type`) and OAuth/PKCE returns (`code`). Only
redirect to in-site paths (`safeNext`). Failures go to `/login?error=...`.

## Database and row-level security

There are **no application tables yet**, so there are no RLS policies to test.
Users live in Supabase's own `auth.users`. The first table (for example
server-side chat history) must be created together with RLS enabled and
policies like `using (auth.uid() = user_id)`, and must get tests proving that
user A cannot read or change user B's rows. Until then:

- Chats are stored in the browser under a per-user key and cleared on sign-out.
  That stops casual sharing on one computer. It is **not** a security boundary.

## Testing

`pnpm test:e2e` runs two groups:

1. **No keys**: every account screen is honest ("not set up") and nothing fakes success.
2. **Auth on, service unreachable (fake address)**: protected pages and APIs
   fail closed, links can't redirect off-site, only configured providers show.

Not covered (needs real keys): actual sign-up, email delivery, verification,
password reset, OAuth round trips, account deletion, and cross-account isolation.

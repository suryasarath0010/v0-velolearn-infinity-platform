# Setting up accounts (Supabase)

> **A parent or guardian should own the Supabase account** (you are under 18)
> and review/accept its terms. An adult should also own or supervise any
> external developer accounts and OAuth credentials where required. An AI
> coding assistant cannot accept agreements or safely handle private credentials.
> The free plan is enough to start. Free projects pause after about a week
> without activity. Do not upgrade to a paid plan without discussing it first.

Never paste real keys into the repository, a chat, or an issue.

## 0. Check what is already configured (do this first)

If you already created a project and filled in `.env.local`, don't start over.
Run this in the Codespace terminal (or your laptop) from the project folder:

```
pnpm check:env
```

It never prints keys. It tells you whether the URL and public key look right,
whether a secret key was put in a public variable by mistake, and (by asking
Supabase, with your public key, exactly like the browser does) whether email
confirmation is on and which of Google / GitHub / Apple are switched on. Fix
anything marked ERROR, then continue below. Use `pnpm check:env --offline` to
skip the Supabase call.

## 1. Create the project (Supabase dashboard)

1. Create a Supabase project (free plan).
2. **Project Settings → API**: copy the **Project URL** and the **anon / publishable key**.
3. Add them as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   in **Vercel → Project → Settings → Environment Variables** and in
   **GitHub → Settings → Codespaces → Secrets**.

## 2. URL settings (Authentication → URL Configuration)

- **Site URL**: your live address (for example `https://<your-app>.vercel.app`).
- **Redirect URLs** (add each): `https://<your-app>.vercel.app/**`,
  `http://localhost:3000/**`, and your Codespaces address
  (`https://<name>-3000.app.github.dev/**`). Add Vercel preview URLs if needed.

## 3. Email (Authentication → Sign In / Providers → Email)

- Turn **Confirm email ON** (this is the email verification step).
- Minimum password length: **8** or more.
- Optional: turn on "Secure password change" and "Secure email change".
- **Email templates** (Authentication → Email Templates). Use these links so
  confirmation works in any browser:
  - Confirm signup: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/dashboard`
  - Reset password: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password`
  - Change email: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email_change&next=/account`
- **Important:** Supabase's built-in email sender only emails your own team
  members and is heavily limited. Real users need **custom SMTP**
  (Project Settings → Authentication → SMTP). Many providers have free tiers;
  this needs your decision and an account, so we will discuss it first.

## 4. Social sign-in (Google, GitHub, Apple)

The application code supports all three providers and has automated PKCE-flow
coverage for Google, GitHub and Apple. That verifies our redirect and callback
logic against a fake provider endpoint; it does **not** prove a live provider
account is configured or that a real sign-in succeeds. A button only appears
once the provider is configured **and** you add its name to
`NEXT_PUBLIC_AUTH_PROVIDERS`. Do one provider at a time and test it before
adding the next.

For every provider you need your **Supabase callback URL**:
`https://<your-project-ref>.supabase.co/auth/v1/callback`. Copy the exact value
from **Supabase dashboard → Authentication → Sign In / Providers → (provider)**.

Also make sure **Authentication → URL Configuration → Redirect URLs** contains
`https://<your-app>.vercel.app/**`, `http://localhost:3000/**` and your
Codespaces address. If the return address isn't on this list Supabase silently
sends people to the Site URL instead, and sign-in looks broken.

### Google
1. Have the adult/guardian account owner open Google Cloud Console and create or pick a project.
2. **Google Auth Platform**: set up **Branding** (app name, support email),
   **Audience** (External), and **Data Access** (keep `openid`, email, profile;
   do not add sensitive scopes).
3. **Clients → Create client**, type **Web application**.
4. **Authorized JavaScript origins**: your live site address and `http://localhost:3000`.
5. **Authorized redirect URIs**: the Supabase callback URL above.
6. Create, then copy the **Client ID** and **Client secret**.
7. Supabase: **Authentication → Sign In / Providers → Google**: switch on, paste
   both, **Save**. (The secret goes only into Supabase, never into this repo.)
- While the consent screen is in "Testing", only test users you list can sign in.
  Publishing it later may need Google's review. Remove `localhost` origins before launch.

### GitHub
1. Have the adult/guardian account owner open GitHub → profile picture → **Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Application name: VeloLearn. **Homepage URL**: your live site.
   **Authorization callback URL**: the Supabase callback URL above.
   Leave "Enable Device Flow" unchecked. **Register application**.
3. Copy the **Client ID**, click **Generate a new client secret**, copy it now
   (it is shown once).
4. Supabase: **Authentication → Sign In / Providers → GitHub**: switch on, paste
   Client ID and secret, **Save**.
- A GitHub user with no verified email can't be signed in; the app shows a clear message.

### Apple (later, needs a paid adult account)
Requires an **Apple Developer Program** membership (paid; adults only, so a
parent or guardian must own it; please check the current fee). You will need:
1. An **App ID** with "Sign in with Apple" enabled.
2. A **Services ID** (for example `com.yourname.velolearn.web`) with
   "Sign in with Apple" configured: Website URLs → domain `<project-ref>.supabase.co`,
   Return URL = the Supabase callback URL.
3. A **Key** (.p8 file) with "Sign in with Apple" enabled. Note the **Key ID**
   and your **Team ID**. Keep the .p8 file private; never commit it.
4. Generate the **client secret** from the .p8 using the tool linked in
   Supabase's Apple guide (runs in the browser; not Safari).
5. Supabase: **Authentication → Sign In / Providers → Apple**: switch on, put
   the **Services ID first** in "Client IDs", paste the generated secret, **Save**.
- **The secret expires every 6 months.** Put a reminder in your calendar; when it
  expires Apple sign-in fails until you generate and paste a new one.
- Apple sends the person's name only the first time. Users may hide their email
  (Apple then gives a private relay address).

### Turn the buttons on
After a provider works end to end (sign in, sign out, sign in again), set
`NEXT_PUBLIC_AUTH_PROVIDERS` in Vercel and Codespaces, for example `google,github`,
and redeploy or restart. Then run `pnpm check:env`: it warns if you list a
provider Supabase hasn't enabled.

### Linking accounts
Supabase links sign-ins that share the same **verified** email into one account
(so Google and email/password for the same address are one user). Only use
providers that verify emails. Do not enable "manual linking" until we add a screen for it.

## 5. Account deletion (optional)

Add `SUPABASE_SERVICE_ROLE_KEY` **only** as a Vercel / Codespaces **secret**.
It bypasses all database security. Never prefix it with `NEXT_PUBLIC_`. Without
it, "Delete my account" tells the user it isn't enabled.

The current endpoint first attempts a global sign-out to revoke refresh
sessions, then deletes the Supabase Auth user. Already-issued access JWTs can
remain valid until they expire, so this is not a substitute for short token
lifetimes and session checks on sensitive future APIs. Also, the current VeloLearn
staging project has no application tables: before launch, any future user-owned
rows and stored files need an explicit deletion/retention policy and verified
cleanup workflow. Do not advertise complete data erasure until that exists.

## 6. Check it works

With the variables set, run the app and test by hand: sign up, click the email
link, sign in, sign out, "Forgot password", change password, change email,
visit `/dashboard` while signed out (should go to login). Then run the
automated browser tests. Real email and provider sign-in still require
configured external services and a test account.

## Notes

- Existing accounts with the same verified email are linked by Supabase's
  default behaviour; review this setting before enabling several providers.
- Sign-in stays for the whole session; "Sign out" clears private chat data
  from the browser.
- Children's data needs a privacy policy and age/consent rules (they differ by
  country). Get proper advice before a public launch.

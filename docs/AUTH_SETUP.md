# Setting up accounts (Supabase)

> **A parent or guardian should own the Supabase account** (you are under 18)
> and agree to its terms. Claude cannot do these steps or accept agreements.
> The free plan is enough to start. Free projects pause after about a week
> without activity. Do not upgrade to a paid plan without discussing it first.

Never paste real keys into the repository, a chat, or an issue.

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

## 4. Social sign-in (optional, one at a time)

Callback URL to give each provider (shown in Supabase under the provider):
`https://<project-ref>.supabase.co/auth/v1/callback`

- **Google**: Google Cloud Console → OAuth consent screen + OAuth client
  (Web). Paste client ID/secret into Supabase → Providers → Google.
- **GitHub**: GitHub → Settings → Developer settings → OAuth Apps. Paste into
  Supabase → Providers → GitHub.
- **Apple** (later): needs an Apple Developer account (paid, adults only; I
  believe about $99 a year, please verify) and the client secret must be renewed
  every 6 months. Skip it at first.

After a provider works end to end (sign in, sign out, sign in again), add its
name to `NEXT_PUBLIC_AUTH_PROVIDERS` (for example `google,github`). A button
never appears for a provider that isn't listed.

## 5. Account deletion (optional)

Add `SUPABASE_SERVICE_ROLE_KEY` **only** as a Vercel / Codespaces **secret**.
It bypasses all database security. Never prefix it with `NEXT_PUBLIC_`. Without
it, "Delete my account" tells the user it isn't enabled.

## 6. Check it works

With the variables set, run the app and test by hand: sign up, click the email
link, sign in, sign out, "Forgot password", change password, change email,
visit `/dashboard` while signed out (should go to login). Then tell Claude, who
can add automated tests that use a throwaway test project.

## Notes

- Existing accounts with the same verified email are linked by Supabase's
  default behaviour; review this setting before enabling several providers.
- Sign-in stays for the whole session; "Sign out" clears private chat data
  from the browser.
- Children's data needs a privacy policy and age/consent rules (they differ by
  country). Get proper advice before a public launch.

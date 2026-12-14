# Authentication security review

**Review date:** 2026-12-14  
**Branch:** `security/velolearn-remediation`  
**Scope:** Static review of authentication, callback, session, and account-deletion code plus the existing Playwright security tests. This is not a live-provider penetration test.

## Executive summary

The reviewed authentication paths have several useful protections in place:

- Server-side session checks use Supabase `auth.getUser()`, not an unverified cookie decode.
- Protected dashboard/account paths and API routes fail closed when a verified session is absent.
- Redirect destinations are constrained to same-site paths.
- OAuth and email-link callbacks use configured application origins and do not trust forwarded host/protocol headers.
- PKCE is exercised in the synthetic OAuth flow tests.
- Account deletion checks authentication, exact request origin, explicit confirmation, and a shared rate limit before revoking sessions and deleting the user.
- The service-role client is isolated in a `server-only` module.
- Password changes now report the result of the separate other-session revocation attempt accurately; a failed or uncertain revocation is not presented as successful.

No confirmed exploitable issue was found in this static pass. Real provider and live-session behavior remain unverified because no live Supabase credentials or provider configuration are available in the Vercel project.

## Reviewed controls

### Session validation and route protection

- `lib/supabase/proxy.ts` refreshes cookies and verifies the user through `auth.getUser()`.
- If Supabase is unavailable, the proxy treats the visitor as signed out.
- `proxy.ts` redirects signed-out visitors away from dashboard/account pages and rejects unauthenticated API requests.
- API handlers independently verify sessions where required; the proxy is not the only authorization boundary.
- Supabase SSR cache-protection headers are copied to the outgoing response when cookies are refreshed.

### Redirects and callback handling

- `lib/auth/redirect.ts` rejects external, protocol-relative, backslash-based, control-character, and oversized redirect values.
- `lib/auth/handle-link.ts` accepts only supported email OTP types or a PKCE authorization code, exchanges/verifies them with Supabase, and redirects only to the configured application origin plus a validated local path.
- `lib/auth/origin.ts` uses explicit `NEXT_PUBLIC_APP_URL` / `APP_URL` allowlists in production. Forwarded host/protocol headers are not trusted as an origin allowlist.
- OAuth error messages are classified and sanitised rather than reflecting provider-supplied descriptions.

### Account deletion and privileged access

- `app/api/account/delete/route.ts` requires a configured auth deployment, exact same-site Origin, a verified user, a server-only admin client, a shared rate-limit allowance, and an explicit `DELETE` confirmation.
- It globally signs out the user's refresh sessions before deleting the Auth user.
- `lib/supabase/admin.ts` is marked `server-only`; the service-role key is not read by browser code.
- Important platform limitation: already-issued access JWTs may remain valid until expiry. Sensitive operations should use short token lifetimes or an explicit session-revocation check if immediate revocation is required.

### Password-change session handling

- After `auth.updateUser({ password })` succeeds, the client separately calls `auth.signOut({ scope: "others" })`.
- The result is checked, including returned errors and thrown failures.
- The UI message distinguishes confirmed other-session revocation from an outcome that could not be confirmed, while preserving the fact that the password itself changed successfully.
- `tests/session-revocation.spec.ts` covers both message outcomes.
- This is client-side best-effort session cleanup, not proof of immediate invalidation of already-issued access JWTs.

## Existing automated coverage

The security branch includes:

- `tests/auth.spec.ts`: honest unconfigured behavior, validation, no fake sign-in, and mobile auth-screen checks.
- `tests/auth-configured.spec.ts`: fake configured-but-unreachable service, signed-out route/API gates, security headers, origin checks, and invalid recovery links.
- `tests/oauth-flow.spec.ts`: synthetic Google/GitHub/Apple PKCE initiation, hostile redirect rejection, callback error sanitisation, forged code rejection, and forwarded-host spoofing.
- `tests/oauth-units.spec.ts` and `tests/redirect.spec.ts`: focused redirect/provider validation.
- `tests/session-revocation.spec.ts`: honest password-change messaging when other-session revocation succeeds or cannot be confirmed.

GitHub Actions run `49291375014` completed successfully on commit `41310a3` for TypeScript, focused AI/auth lint, and browser end-to-end tests after the durable RLS migration and AI safety/privacy architecture documentation were added. These tests use a fake/unreachable Supabase endpoint; they do not prove that real OAuth providers, email delivery, or live session revocation are correctly configured.

**Staging rate-limit dependency:** The repository contains
`supabase/migrations/20261213120000_security_rate_limits.sql`, which creates
`consume_security_rate_limit` and its backing table. The staging migration
history currently contains only the disposable RLS probe/cleanup entries; the
rate-limit migration has not been applied there. The application deliberately
fails closed when the shared rate-limit RPC is unavailable, so rate-limited
Neural Engine and account-deletion paths will return a temporary-unavailable
response until the migration is applied and verified in staging. This is a
staging readiness item, not a reason to weaken the fail-closed behavior.

## Follow-up items before enabling real accounts

1. Configure and verify the staging Supabase URL and public key through the approved secret/configuration workflow; never commit or paste secrets into chat.
2. Configure one OAuth provider at a time and verify its callback URL, PKCE exchange, account linking behavior, and error handling with disposable test accounts.
3. Test email confirmation, resend, password reset, and password change with a dedicated staging inbox.
4. Verify account deletion using a disposable staging account, including failure paths. Do not use a real learner account.
5. Decide whether immediate access-token revocation is required for sensitive operations; global sign-out alone does not invalidate already-issued JWTs before expiry.
6. Add abuse/rate-limit monitoring and confirm Supabase Auth's configured email and sign-in limits before public launch.

## Explicit non-claims

- No real Google, GitHub, or Apple sign-in was completed.
- No live email confirmation or password recovery email was sent.
- No real account was deleted.
- No live staging Auth users or provider secrets were inspected.
- Passing synthetic tests does not replace a staging acceptance test or an independent security review.

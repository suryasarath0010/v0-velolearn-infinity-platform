# VeloLearn Second-Pass Security Remediation

Date: 2026-12-13

Base: `722d0723cd6ae90899aaca67067248a3b88421df`

Previous remediation: `219bbc9bae8f42fc83fe48850ffd6939b04a242f`

## Executive summary

The five second-pass compatibility and verification findings were resolved or
bounded with an explicit live-verification procedure. No confirmed
exploitable vulnerability remains in the changed code. The implementation now:

- ignores forwarded-host and forwarded-protocol headers for auth redirects;
- supports exact configured application-origin allowlisting;
- adds custom Supabase origins to CSP dynamically;
- validates account-deletion Origins exactly;
- hardens the shared rate-limit migration;
- passes isolated PostgreSQL role, grant, table, bucket, and concurrency tests;
- preserves the unconfigured/demo PDF flow; and
- passes the complete 80-test Playwright suite.

## Finding checklist

### 1. Custom Supabase domains may be blocked by CSP

- Severity: Medium
- Root cause: CSP hard-coded `*.supabase.co` origins.
- Files changed: `next.config.mjs`
- Fix: derive HTTP(S) and WebSocket origins from
  `NEXT_PUBLIC_SUPABASE_URL` and append the exact origins to `img-src` and
  `connect-src`.
- Test: `tests/security-units.spec.ts` verifies a local/custom Supabase origin
  appears in CSP for both HTTP and WebSocket connections.
- Status: Resolved for configured custom origins.
- Remaining risk: live CSP behavior, custom CDN origins, and third-party assets
  still require browser verification.

### 2. Forwarded callback/account origin handling

- Severity: Medium
- Root cause: second-pass callback allowlisting could inherit
  deployment-specific forwarded headers and fallback behavior.
- Files changed: `lib/auth/origin.ts`,
  `app/api/account/delete/route.ts`,
  `tests/oauth-flow.spec.ts`,
  `tests/security-units.spec.ts`
- Fix:
  - Removed all forwarded-host/protocol trust.
  - Uses `NEXT_PUBLIC_APP_URL` and `APP_URL` as exact origin allowlists.
  - Falls back to the actual request origin only when no explicit allowlist is
    configured.
  - Account deletion requires an exact scheme/host/port match.
- Tests:
  - forged and malformed forwarded headers;
  - external/protocol-relative destinations;
  - exact, cross-origin, malformed, and scheme-less deletion origins.
- Status: Resolved locally.
- Remaining live verification: test real reverse-proxy `Origin` and
  `request.nextUrl.origin` values in staging.

### 3. Rate limiting could make operations unavailable

- Severity: Medium
- Root cause: missing or unavailable migration/service-role configuration
  made operations fail closed.
- Files changed: `lib/security/rate-limit.ts`,
  `app/api/neural-engine/route.ts`,
  `app/api/account/delete/route.ts`,
  `supabase/migrations/20261213120000_security_rate_limits.sql`
- Fix:
  - Fail closed with explicit `503` only for unavailable shared infrastructure.
  - Return `429` for enforced limits.
  - Use server-only service-role RPC access.
  - Harden SQL parameter validation and bucket-key format.
- Tests:
  - approved, limited, unavailable, and concurrent RPC mock behavior;
  - isolated PostgreSQL grant, role, table, parameter, rollover, and concurrency
    tests.
- Status: Resolved locally.
- Remaining live verification: apply and exercise the migration in staging
  Supabase; verify the service-role key is server-only.

### 4. Migration lacked live validation and cleanup

- Severity: Low/Medium
- Root cause: migration had no isolated execution or cleanup evidence.
- Files changed:
  `supabase/migrations/20261213120000_security_rate_limits.sql`,
  `tests/security-units.spec.ts`
- Fix:
  - Revoked table access from public, anon, authenticated, and service_role.
  - Revoked execute from public, anon, and authenticated.
  - Granted execute only to service_role.
  - Added bucket-key, limit, and window validation.
  - Added seven-day stale-row cleanup.
  - Retained atomic `INSERT ... ON CONFLICT` concurrency semantics.
- Local SQL test results:
  - migration applied successfully to PostgreSQL 16;
  - anon execute denied;
  - anon direct table access denied;
  - invalid bucket-key rejected;
  - fixed-window rollover reset correctly;
  - 20 concurrent requests against limit 10 produced exactly 10 allowed and
    10 blocked.
- Status: Safe to apply to staging after normal review.
- Remaining live verification: staging and production Supabase role behavior;
  no production migration was applied.

### 5. Test coverage and live-environment gaps

- Severity: Low/Medium
- Root cause: mocked RPC tests did not cover real grants, live migrations, or
  every browser/proxy behavior.
- Files changed: `tests/security-units.spec.ts`,
  `tests/auth-configured.spec.ts`, `tests/oauth-flow.spec.ts`,
  `package.json`
- Fix:
  - Added migration permission/static tests.
  - Added concurrent and unavailable limiter tests.
  - Added CSP/custom-origin tests.
  - Added malformed/cross-origin account deletion tests.
  - Added exact forwarded-header behavior tests.
  - Installed Chromium and ran the complete Playwright suite.
- Status: Resolved locally.
- Remaining live verification: OAuth provider configuration, email recovery,
  live RLS, live RPC grants, live proxy/origin values, and live account deletion
  require staging or authenticated Supabase access.

## Dependency compatibility

The previous remediation moved Next.js from `16.2.4` to `16.5.1`. The lockfile
and build confirm a consistent Next.js resolution. `package.json` also pins
PostCSS `8.5.35`, Autoprefixer `10.7.1`, Zod `4.6.7`, and uses narrow overrides
for vulnerable transitive packages. Recharts remains at `2.15.0` because
`3.11.3` is incompatible with the existing chart wrapper types.

Production dependency audit: no known vulnerabilities.

## Unconfigured/demo regression resolved

The first follow-up implementation initially blocked PDF processing when
Supabase was unconfigured. The route was corrected so:

- unconfigured deployments preserve the demo PDF flow; and
- configured deployments require an independently verified Supabase session
  and enforce the shared limiter.

The complete suite verified this distinction.

## Test results

- TypeScript: Passed.
- Focused ESLint: Passed for remediation files.
- Full ESLint: Existing baseline failures remain in:
  `components/ui/carousel.tsx`,
  `components/ui/sidebar.tsx`,
  `components/ui/use-mobile.tsx`,
  `hooks/use-mobile.ts`,
  plus existing warnings in layout/hooks/Neural Engine files.
- Production build: Passed.
- `pnpm audit --prod`: No known vulnerabilities.
- Secret scan: No credential patterns found.
- Environment checker: 0 problems and 0 warnings.
- Chromium: Installed and used successfully.
- Complete Playwright suite: 80 passed.
- Isolated PostgreSQL migration tests: Passed role, table, grant, parameter,
  rollover, and concurrency checks.

## Remaining live-verification requirements

1. Apply the migration to staging, never production from this pass.
2. Set the exact production or staging `NEXT_PUBLIC_APP_URL`/`APP_URL`.
3. Set `SUPABASE_SERVICE_ROLE_KEY` only in server-side secrets.
4. Verify real proxy and browser `Origin` behavior.
5. Verify custom Supabase CSP domains and asset behavior.
6. Verify Supabase OAuth callback URLs and provider settings.
7. Verify email confirmation and password recovery in staging.
8. Verify live RLS and storage isolation before application tables/buckets are
   introduced.
9. Verify live account deletion only with a disposable test account.

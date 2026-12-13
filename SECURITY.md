# VeloLearn Security Requirements

Minimum engineering controls. This document supplements the existing security remediation report.

## Secrets and credentials
- Never commit, print, paste into issues, or log passwords, tokens, private keys, service-role keys or AI provider keys.
- `NEXT_PUBLIC_*` values must never contain secrets.
- Supabase service-role and AI provider keys are server-only.
- Rotate any credential suspected of exposure; do not repeat it in reports.
- Separate local, staging and production credentials.

## Authentication and authorization
- Verify sessions server-side on every protected page/API.
- Never trust client-supplied user IDs or role claims without server verification.
- Validate callback destinations against explicit allowlists.
- Require same-origin/CSRF protections for state-changing endpoints.
- Use secure cookie/session defaults and avoid leaking auth errors or account existence.

## Database and storage
- Enable RLS on every user-owned table.
- Scope reads, inserts, updates and deletes to the verified owner.
- Test that user A cannot read, modify or delete user B's records.
- Use private storage buckets and ownership-scoped object policies.
- Keep service-role access limited to narrowly scoped server operations.
- Apply and test migrations in staging before production.
- Entitlements, credits, billing status, usage quotas and premium flags must be changed only by trusted server-side logic.

## Legacy Supabase findings (read-only audit, 2026-12-13)
The older `suryasarath0010's Project` contains 19 public tables, all with RLS enabled and all reporting zero rows. It has one Auth account, no buckets and no recorded migrations. No personal account data was inspected.

Do not reuse this schema until reviewed:
1. **High — possible profile email exposure:** `profiles` has a SELECT policy with `USING (true)`; anon has table/column SELECT including email. There are currently no rows, but future profiles could expose emails.
2. **High — client-editable entitlements:** authenticated users have UPDATE privileges/policies on `subscriptions`; fields such as `plan_type`, `credit_balance` and `status` are owner-editable.
3. **High — client-editable usage counters:** authenticated users can update `audio_usage.free_uses_remaining` and `feature_usage.usage_count`.
4. **Medium — no policies on seven RLS tables:** `artifact_files`, `artifacts`, `comments`, `follows`, `posts`, `purchases`, `scholars`. Current effect is deny-by-default; policies are required before enabling access.
5. **Medium — Auth hardening:** Supabase advisor reports leaked-password protection disabled.
6. **Low/Medium — RLS performance:** advisor reports repeated per-row evaluation of auth functions; assess documented optimization after tests.
7. **Needs investigation — DDL event trigger on both projects:** advisor flags anon/authenticated EXECUTE grants on SECURITY DEFINER `public.rls_auto_enable()`. Read-only SQL confirms it returns `event_trigger`, is attached to `ensure_rls`, and pins `search_path=pg_catalog`; its body enables RLS on newly created public tables. Event-trigger functions are special-purpose, so determine whether the grants create any callable path and whether this is expected platform automation before changing it. No grants or function definitions were changed.

The newer `VeloLearn` project has zero public tables, Auth users and storage buckets; no recorded migrations. It is the owner's preferred staging candidate, but remains unconfigured and untouched. Both projects reported healthy status during the audit.

## Performance observations (legacy project)
- Supabase performance advisor reports 32 RLS policies with auth-function initplan warnings and five unindexed foreign keys. These are optimization findings, not demonstrated data-exposure vulnerabilities. Validate with representative query plans before changing policies/indexes.
- Advisor reports unused indexes as well; do not remove them solely from a zero-row/low-traffic snapshot.
- Newer staging candidate returned no performance or health advisor findings during this audit.

## Browser-local learning data
- The Learning Library stores bounded PDF text previews in browser local storage; it is not a secure account database or cross-device sync.
- Treat browser storage as accessible to anyone with access to that browser profile. Do not store passwords, tokens or other secrets there.
- Validate stored records before rendering, cap entry count and preview length, and handle storage quota/unavailability without losing the underlying PDF extraction result.
- Sign-out and account deletion attempt to clear local library keys. Browser storage can be unavailable, so this is best-effort cleanup rather than a guaranteed remote deletion mechanism.

## AI and uploaded content
- Treat prompts, uploads, retrieved text and model outputs as untrusted.
- Defend against prompt injection in documents and websites.
- Validate model output against schemas; escape rendered content; never execute generated code/HTML.
- Minimise personal data sent to providers.
- Provide user controls for AI use, retention and deletion.
- Apply per-user quotas, rate limits, timeouts and cost budgets.

## Privacy and young users
- Collect only data needed for a clear learning purpose.
- Do not infer sensitive traits or build advertising profiles.
- Make learning analytics visible and user-controllable.
- Define age-appropriate experiences, consent, retention and deletion before launch.
- Obtain qualified review of privacy and child-safety obligations in each intended region.

## Operational security
- Use least-privilege CI permissions and protect deployment credentials.
- Run dependency, static, unit and end-to-end checks on pull requests.
- Redact logs; do not store document content or credentials in telemetry.
- Maintain backups and test restoration before production data launch.
- Prepare incident response and vulnerability reporting.

## Release boundaries
Stop for approval before production deployments/configuration, production database changes, destructive changes to projects/data/recovery branches, purchases, paid subscriptions or legal agreements.

## Current known gaps
- Live staging auth/OAuth/email verification pending.
- Security rate-limit migration has local test evidence but has not been applied to staging.
- Application database tables, RLS policies and storage buckets are not implemented in the current security baseline.
- AI provider is not selected or connected.
- Production readiness has not been established.

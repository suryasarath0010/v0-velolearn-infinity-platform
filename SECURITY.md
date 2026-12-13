# VeloLearn Security Requirements

This document defines minimum engineering controls. It supplements, and does not replace, the existing security remediation report and setup guide.

## Secrets and credentials
- Never commit, print, paste into issues, or log passwords, tokens, private keys, service-role keys or AI provider keys.
- Public `NEXT_PUBLIC_*` values must never contain secrets.
- Supabase service-role and AI provider keys are server-only.
- Rotate any credential suspected of exposure; do not repeat it in reports.
- Use separate credentials for local, staging and production.

## Authentication and authorization
- Verify sessions server-side on every protected page/API.
- Never trust client-supplied user IDs or role claims without server verification.
- Validate callback destinations against explicit allowlists.
- Require same-origin/CSRF protections for state-changing endpoints.
- Use secure cookie/session defaults and avoid leaking auth errors or account existence.

## Database and storage
- Enable RLS on every user-owned table.
- Policies must scope reads, inserts, updates and deletes to the verified owner.
- Test that user A cannot read, modify or delete user B's records.
- Use private storage buckets and ownership-scoped object policies.
- Keep service-role access limited to narrowly scoped server operations.
- Apply and test migrations in staging before production.
- Never trust a client-provided user ID when enforcing ownership.
- Subscription entitlements, credits, billing status, usage quotas and premium flags must be changed only by trusted server-side logic, not by a user-editable row.

## Findings from the 2026-12-13 read-only legacy Supabase audit
The older `suryasarath0010's Project` contains 19 public tables. All have RLS enabled and all reported zero rows. It has one Auth account, no storage buckets and no recorded migrations. No personal account data was inspected.

Do not reuse this schema until the following are reviewed:
1. **Public profile exposure:** `profiles` has a SELECT policy with `USING (true)`; anon has SELECT privileges on the table and the email column. It currently has no rows, but new profiles could expose email addresses publicly. Remove public email access and define a minimal public profile view only if required.
2. **Client-editable entitlements:** authenticated users have UPDATE privileges and owner-scoped policies on `subscriptions`. Sensitive fields including `plan_type`, `credit_balance` and `status` are updateable by the row owner. Move entitlement writes to trusted server-side billing/admin logic and restrict client column grants.
3. **Client-editable usage counters:** authenticated users can update `audio_usage.free_uses_remaining` and `feature_usage.usage_count`. Move quota accounting to trusted server-side operations.
4. **Tables without policies:** seven tables have RLS enabled but no policies (`artifact_files`, `artifacts`, `comments`, `follows`, `posts`, `purchases`, `scholars`). This currently denies client access; design explicit policies before enabling any feature.
5. **Auth configuration:** Supabase advisor reports leaked-password protection is disabled. Review and enable it before real user sign-up.
6. **RLS performance:** advisor reports repeated per-row evaluation of auth functions in policies. Consider the documented `(select auth.uid())` pattern after functional tests.
7. **Platform event-trigger warning:** advisor flags grants on `public.rls_auto_enable()`, a SECURITY DEFINER function attached to the `ensure_rls` DDL event trigger. Confirm platform-managed semantics and intended privileges before changing it; do not treat it as an ordinary application RPC without verification.

The newer `VeloLearn` Supabase project currently has zero public tables, zero Auth users and zero storage buckets. Both projects report healthy status. Neither has recorded migrations. Project purpose (staging vs production) remains unconfirmed. No project was modified during this audit.

## AI and uploaded content
- Treat prompts, uploads, retrieved text and model outputs as untrusted.
- Defend against prompt injection in documents and websites.
- Validate model output against schemas before use.
- Escape output in UI; never execute generated code or HTML.
- Do not send secrets or unnecessary personal data to providers.
- Provide user-facing controls for AI use, retention and deletion.
- Apply per-user quotas, rate limits, timeouts and cost budgets.

## Privacy and young users
- Collect only data needed for a clear learning purpose.
- Do not infer sensitive traits or build advertising profiles.
- Make learning analytics visible and user-controllable.
- Define age-appropriate experiences, parental/guardian consent where legally required, retention and deletion before public launch.
- Obtain qualified review of privacy and child-safety obligations in each intended region.

## Operational security
- Use least-privilege CI permissions and protect deployment credentials.
- Run dependency, static, unit and end-to-end checks on pull requests.
- Redact logs and avoid storing document content or credentials in telemetry.
- Maintain backups and test restoration before production data launch.
- Prepare incident response and vulnerability reporting procedures.

## Release boundaries
Automation and developers must stop for approval before:
- production deployments or production configuration changes;
- production database migrations or data deletion;
- deleting/pausing existing Supabase projects or recovery branches;
- purchases, paid subscriptions, legal agreements or other financial commitments.

## Current known gaps
- Live staging auth/OAuth/email verification is pending.
- The security rate-limit migration has local test evidence but has not been applied to staging.
- Application database tables, RLS policies and storage buckets are not implemented in the repository's current security baseline.
- AI provider is not selected or connected.
- Production readiness has not been established.

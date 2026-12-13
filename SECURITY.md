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
- Application database tables, RLS policies and storage buckets are not implemented.
- AI provider is not selected or connected.
- Production readiness has not been established.

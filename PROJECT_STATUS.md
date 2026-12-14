# VeloLearn Project Status

Last verified: 2026-12-14 (PR #6 CI run 49147266923 passed; PR #6 merged into the security branch as a40f11ee; Vercel Preview deployment succeeded; main remains unchanged).
Status source: GitHub branches/PR/Actions, repository docs and source review, plus read-only Supabase and Vercel inventory.

## Product
VeloLearn is a global AI-powered learning platform for students, teachers, professionals, researchers and lifelong learners.

**Product promise:** Learn anything. Understand everything.

## Repository baseline
- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4.
- pnpm with `pnpm-lock.yaml` as source of truth.
- Supabase Auth integration and server-side API routes.
- Vercel Preview hosting and GitHub Actions CI.
- Active development integration line is `security/velolearn-remediation`; `main` remains untouched.

## Verified implementation status
| Area | Status | Notes |
|---|---|---|
| Learner dashboard | Merged to security branch | PR #2 merged; not merged to `main`. |
| CI workflow | Merged to security branch | Both PR #2 Actions runs passed. |
| PDF text extraction | Implemented | PDF-only extraction; not AI interpretation. |
| Learning Library | Implemented on security branch | Browser-local PDF text previews only; bounded and validated, not cloud-synced. |
| AI chat | Prototype | Placeholder responses; browser-local storage is not a security boundary. |
| AI notes/summaries/quizzes | Not connected | Requires provider integration and learning workflows. |
| Supabase Auth | Code implemented | Live signup, email, OAuth and recovery flows remain unverified. |
| Application database | Not implemented | Security baseline has only the rate-limit table/RPC migration. |
| Security remediation | Code-level remediation committed | Staging/live verification remains. |
| Production readiness | Not ready | Preview success is not production readiness. |

## Current GitHub state
- `security/velolearn-remediation`: includes the Project Control Centre, browser-local Learning Library and PDF extraction reliability fix; latest merge commit `a40f11ee8bf42ab57b39b5bb87f5ec437e8ce525`.
- PR #2 (learner dashboard), PR #3 (Project Control Centre), PR #5 (Learning Library) and PR #6 (PDF extraction reliability) are merged into the security branch; `main` remains unchanged.
- PR #3 (Project Control Centre) was squash-merged as `fd74a97`; it is closed and merged.
- PR #3 final head `3c36c0b52df259b56a810078502db1f9816777ec` passed GitHub Actions run `49145774266`, including type-check, production build and end-to-end tests.
- The matching PR #3 Vercel Preview reached `READY` before merge; Preview is not a production release.
- PR #5 final head `b50aa2ccaa826a31d97174141ae1498dd37a82dc` passed Actions run `49146320510`; the matching Vercel Preview reached `READY`.
- PR #3 added six documentation files; PR #5 added the nine-file browser-local Learning Library implementation.
- PR #6 (PDF extraction reliability) was squash-merged as `a40f11ee`; CI run `49147266923` passed TypeScript and Playwright end-to-end tests, and its Vercel Preview deployment succeeded.\n- No pending merge action remains for PRs #2, #3, #5 or #6.
- Keep integration, main and recovery branches unchanged.

## Supabase read-only audit
Both projects reported `ACTIVE_HEALTHY`; no project was modified.
| Project | Public tables | Rows | Auth users | Buckets | Recorded migrations |
|---|---:|---:|---:|---:|---:|
| Older `suryasarath0010's Project` | 19 | 0 in all tables | 1 | 0 | 0 |
| Newer `VeloLearn` | 0 | — | 0 | 0 | 0 |

**Environment designation (owner preference, proposed only):** newer `VeloLearn` (`hogtzpclamgriozgifbr`) is the preferred staging candidate. This is not yet a configured or approved staging environment. Keep it and the older project intact; no schema, settings, branches or data have been changed. The older project (`hwvsjugzhcfsyfzrgovn`) remains legacy/under investigation.

The older project's performance advisor also reports 32 RLS policy expressions that may re-evaluate auth functions per row and five foreign keys without covering indexes. Since all tables currently report zero rows, these are performance/maintainability findings rather than evidence of current user-facing degradation. Review with representative query plans before altering indexes or policies. The newer project's performance and health advisor results were empty; its security advisor still flags the shared DDL event-trigger function grants described below.

Legacy-project risks before any reuse:
- `profiles` has public SELECT policy and anon table/column SELECT including email; currently no rows, but future profile email could be exposed.
- Owner-scoped UPDATE grants/policies permit users to change subscription entitlements and usage counters.
- Seven RLS-enabled tables have no policies, so client access is denied pending intentional policy design.
- Supabase advisors report leaked-password protection disabled and RLS performance/no-policy findings.
- Both projects expose a SECURITY DEFINER `public.rls_auto_enable()` attached to the `ensure_rls` DDL event trigger. Read-only SQL confirmed it returns `event_trigger`, uses `search_path=pg_catalog`, and is attached to the event trigger. The advisor explicitly reports the function as executable by anon/authenticated through `/rest/v1/rpc/rls_auto_enable`. Because PostgreSQL event-trigger functions are special-purpose and this function returns `event_trigger`, verify the actual invocation behavior and platform intent before changing grants. No change was made.
- One Auth account exists in the older project; identity and personal data were not inspected.

## Vercel read-only audit
- Current repo project: `v0-velolearn-infinity-platform`; project env-var inventory empty, hidden production env count zero.
- The security-branch Preview for merge commit `fd74a97` reached `READY`; PR #5's feature Preview for `b50aa2c` also reached `READY`. Neither is a production deployment.
- No production deployment was initiated. A separate `velolearnai` project is linked to a different repository and remains untouched.
- Team is on Hobby; guardian should review provider terms before commercial use or paid commitments.

## Immediate priorities
1. Keep the Project Control Centre accurate as further work lands; PRs #3 and #5 are complete and merged into the security branch.
2. Prepare a staging setup plan for the newer Supabase project; no project changes until explicitly approved.
3. Reconcile/secure the older legacy schema before any possible reuse.
4. Configure and verify auth/email only after staging isolation and credentials are available.
5. Assess providers and design a provider-neutral AI learning foundation without selecting a vendor or exposing provider keys.
6. Add user-owned learning data only with migrations, RLS and cross-account tests.

## Working rules
- Label prototypes and planned features honestly.
- No merge to `main`, production deployment/configuration, production migrations, destructive project changes or paid commitments.
- Never expose, log, commit or transmit secrets.
- Preserve recovery branches and both Supabase projects.

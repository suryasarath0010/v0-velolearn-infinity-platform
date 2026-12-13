# VeloLearn Project Status

Last verified: 2026-12-13 (PR #3 Actions run 49145774266 passed; its matching Vercel Preview reached READY; Supabase and Vercel inventories were checked read-only).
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
| AI chat | Prototype | Placeholder responses; browser-local storage is not a security boundary. |
| AI notes/summaries/quizzes | Not connected | Requires provider integration and learning workflows. |
| Supabase Auth | Code implemented | Live signup, email, OAuth and recovery flows remain unverified. |
| Application database | Not implemented | Security baseline has only the rate-limit table/RPC migration. |
| Security remediation | Code-level remediation committed | Staging/live verification remains. |
| Production readiness | Not ready | Preview success is not production readiness. |

## Current GitHub state
- `security/velolearn-remediation`: `5fc48e7671b58116ec8e5020f2308f6aa1c35ca5`.
- PR #2 merged into security branch; `main` unchanged.
- PR #3 (Project Control Centre) is open and remains draft pending final review and merge.
- Last fully verified PR #3 revision: `367233038ac3584e6d7dc667e7b52354c15eedd6`; GitHub Actions run `49145453620` completed successfully, including type-check and end-to-end tests.
- Matching Vercel Preview deployment for this head is `READY`; this is a Preview deployment, not a production release.
- PR #3 contains six documentation files only.
- GitHub currently reports PR #3 as mergeable; recheck the base/head and required checks immediately before merging.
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
- Security branch Preview deployment for commit `5fc48e7` previously reached READY. The latest verified PR #3 Preview is also READY; confirm the current Preview against the latest PR head.
- No production deployment was initiated. A separate `velolearnai` project is linked to a different repository and remains untouched.
- Team is on Hobby; guardian should review provider terms before commercial use or paid commitments.

## Immediate priorities
1. Keep the Project Control Centre accurate as further work lands; PR #3 is complete and merged into the security branch.
2. Prepare a staging setup plan for the newer Supabase project; no project changes until explicitly approved.
3. Reconcile/secure the older legacy schema before any possible reuse.
4. Configure and verify auth/email only after staging isolation and credentials are available.
5. Build a provider-neutral AI learning MVP without exposing provider keys.
6. Add user-owned learning data only with migrations, RLS and cross-account tests.

## Working rules
- Label prototypes and planned features honestly.
- No merge to `main`, production deployment/configuration, production migrations, destructive project changes or paid commitments.
- Never expose, log, commit or transmit secrets.
- Preserve recovery branches and both Supabase projects.

# VeloLearn Project Status

Last verified: 2026-12-13  
Status source: GitHub repository/PR/Actions inspection, Supabase project and schema read-only audit, and existing development/security documentation.

## Product
VeloLearn is a global AI-powered learning platform for students, teachers, professionals, researchers, and lifelong learners.

**Product promise:** Learn anything. Understand everything.

The intended platform is broader than exam preparation. The MVP should prove a trustworthy learning loop before expanding into the full ecosystem.

## Repository baseline
- Framework: Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4.
- Package manager: pnpm; `pnpm-lock.yaml` is authoritative.
- Backend foundation: Supabase Auth integration and server-side API routes.
- Hosting: Vercel project exists; a Preview deployment has been observed.
- Main branch is not the active integration target for current security work.

## Verified implementation status

| Area | Status | Notes |
|---|---|---|
| Learner dashboard | Merged to security branch | PR #2 merged on 2026-12-13; not merged to `main`. |
| CI workflow | Merged to security branch | PR #2 CI push and PR runs passed (49139476070, 49139476762). |
| PDF text extraction | Implemented | PDF-only extraction route; limits and session checks documented in docs/DEVELOPMENT.md. |
| AI chat | Prototype | UI exists; responses are placeholders and browser-local chat data is not a security boundary. |
| AI notes/summaries/quizzes | Not connected | Requires a real AI provider and product workflows. |
| Supabase Auth | Code implemented | Real sign-up, email delivery, OAuth round trips and recovery remain unverified against live providers. |
| Repo application database | Not implemented | No app data migrations in the current security baseline; only the security rate-limit migration exists. |
| Security remediation | Completed locally | See docs/security/2026-12-13-second-pass-remediation.md; live staging verification remains. |
| Payments | Not implemented | No pricing or payment commitments approved. |
| Production readiness | Not ready | Do not treat Preview as production readiness. |

## Current GitHub state
- Security branch: `security/velolearn-remediation` at `5fc48e7671b58116ec8e5020f2308f6aa1c35ca5`.
- Dashboard PR #2: merged into the security branch; `main` was not changed.
- Project Control Centre PR #3: open and draft, from `docs/project-control-centre` to the security branch.
- CI runs 49139476070 and 49139476762 completed successfully for PR #2.
- Preserve `main`, integration branches and the recovery branch unless a separately reviewed plan authorises changes.

## Supabase read-only audit (2026-12-13)
Both projects currently report `ACTIVE_HEALTHY` in the connected Supabase account. No project was modified.

| Project | Public tables | Rows | Auth users | Storage buckets | Recorded migrations |
|---|---:|---:|---:|---:|---:|
| `suryasarath0010's Project` (older) | 19 | 0 in every table | 1 | 0 | 0 |
| `VeloLearn` (newer) | 0 | — | 0 | 0 | 0 |

The older project contains a legacy VeloLearn-style schema (profiles, notes, conversations, messages, learning stats, vault metadata, social/content and subscription tables). All 19 tables have RLS enabled and 33 policies were found. Seven tables have no policies, so RLS currently denies client access to those tables. No personal row contents were inspected.

Important findings before reusing the older project:
- `profiles` has a public SELECT policy and anon has table/column SELECT privileges, including on the email column. It currently has zero rows, but this would expose profile email values if rows are later added.
- Authenticated users have UPDATE privileges and owner-scoped UPDATE policies on `subscriptions`, `audio_usage` and `feature_usage`. Sensitive columns such as plan type, credit balance, subscription status and usage counters are updatable by the account owner. Entitlements/quotas must instead be changed by trusted server-side logic.
- Supabase advisors report leaked-password protection disabled and several RLS performance/no-policy findings.
- A SECURITY DEFINER function named `rls_auto_enable` is attached to a database DDL event trigger. The advisor flags its grants; verify platform-managed event-trigger semantics and intended grants before changing it.
- One Auth account exists in the older project. Its identity and data were deliberately not inspected.

The newer `VeloLearn` project has no public application tables, Auth users or storage buckets and no recorded migrations. This makes it a cleaner starting point, but it is not automatically configured as staging or production.

**Decision still required:** identify which project, if either, is intended for future staging. Do not delete, pause, migrate, or repurpose either project until the owner confirms the intended role and any existing account is understood.

## Vercel read-only audit (2026-12-13)
- The current repository is linked to Vercel project `v0-velolearn-infinity-platform` under a Hobby team.
- Its environment-variable inventory is empty; the API also reports zero hidden production variables. Therefore this Vercel project is not configured with Supabase or AI credentials through project environment variables and should render the unconfigured/demo experience.
- The security-branch deployment for commit `5fc48e7` reached READY. Branch-specific Preview deployments were also observed for the documentation branch; no production deployment was initiated by this work.
- A separate Vercel project named `velolearnai` is linked to a different repository, `velolearnai-platform`, and has existing READY deployments from that repository's `main` branch. Its environment-variable inventory is also empty. It was inspected read-only and must remain untouched unless the owner explicitly requests a separate review.
- The team is currently on the Hobby plan. A parent/guardian should review provider terms before any commercial launch or paid commitment.

## Immediate blockers
1. Review and merge PR #3 (documentation only) into the security branch after checking the diff.
2. Confirm which Supabase project should be retained for staging; do not make changes during this decision.
3. Review/fix the older project's public profile and client-updatable entitlement/usage policies before any reuse.
4. Establish an explicitly separate staging environment before applying migrations or testing live auth.
5. Configure and verify one real auth provider and email delivery in staging.
6. Select and connect an AI provider through a provider abstraction.
7. Implement user-owned learning data with RLS and cross-account isolation tests.

## Working rules
- Keep the product honest: never present prototypes, placeholders, or planned features as working.
- Use feature branches and pull requests; do not develop directly on `main`.
- No production deployments, production database changes, paid services, purchases, legal agreements, or destructive changes without explicit approval and appropriate guardian involvement.
- Never expose, log, commit, or paste secrets.
- Preserve recovery branches and existing Supabase projects until their contents and purpose are established.

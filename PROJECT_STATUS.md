# VeloLearn Project Status

Last verified: 2026-12-13  
Status source: repository inspection, GitHub pull request #2, CI run 49139476070, and existing development/security documentation.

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
| Learner dashboard | Implemented on feature branch | PR #2 is still open and draft. |
| CI workflow | Implemented on feature branch | GitHub Actions run 49139476070 passed. |
| PDF text extraction | Implemented | PDF-only extraction route; limits and session checks documented in docs/DEVELOPMENT.md. |
| AI chat | Prototype | UI exists; responses are placeholders and browser-local chat data is not a security boundary. |
| AI notes/summaries/quizzes | Not connected | Requires a real AI provider and product workflows. |
| Supabase Auth | Code implemented | Real sign-up, email delivery, OAuth round trips and recovery remain unverified against live providers. |
| Application database | Not implemented | No application tables yet; only the security rate-limit table/RPC migration exists. |
| Security remediation | Completed locally | See docs/security/2026-12-13-second-pass-remediation.md; live staging verification remains. |
| Payments | Not implemented | No pricing or payment commitments approved. |
| Production readiness | Not ready | Do not treat Preview as production readiness. |

## Current GitHub state
- Security baseline: `security/velolearn-remediation` at `afb741a7b67fc2ccdda306bf6bb8aa0935775fc0`.
- Dashboard work: PR #2, `feature/learning-hub` → `security/velolearn-remediation`.
- PR #2 is open, draft, mergeable, and not merged as of this verification.
- CI push run 49139476070 completed successfully. Re-check the latest PR checks before changing its state.
- `main` and the recovery branch must remain untouched by routine feature work.

## Immediate blockers
1. Complete PR #2 review and decide whether to mark ready and merge into the security branch.
2. Audit both existing Supabase projects without modifying, pausing, or deleting either.
3. Establish an explicitly separate staging environment before applying migrations or testing live auth.
4. Configure and verify one real auth provider and email delivery in staging.
5. Select and connect an AI provider through a provider abstraction.
6. Implement user-owned learning data with RLS and cross-account isolation tests.

## Working rules
- Keep the product honest: never present prototypes, placeholders, or planned features as working.
- Use feature branches and pull requests; do not develop directly on `main`.
- No production deployments, production database changes, paid services, purchases, legal agreements, or destructive changes without explicit approval and appropriate guardian involvement.
- Never expose, log, commit, or paste secrets.
- Preserve recovery branches and existing Supabase projects until their contents and purpose are established.

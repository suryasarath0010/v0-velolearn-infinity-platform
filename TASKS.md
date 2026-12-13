# VeloLearn Task Board

Update this file when work starts, finishes, or is blocked. A checked box means the result has been verified, not merely attempted.

## P0 — Immediate project foundation
- [x] Review dashboard PR #2, verify both GitHub Actions runs passed, and merge into `security/velolearn-remediation` (not `main`).
- [x] Create the six-document Project Control Centre (PR #3 is open and draft).
- [x] Read-only audit of both Supabase projects: table counts, row counts, RLS policies, migration history, storage bucket counts, Auth user counts and security advisors.
- [ ] Review and merge PR #3 after checking its final diff.
- [ ] Decide which existing Supabase project, if either, should become staging. No project changes until purpose is confirmed.
- [x] Read-only inventory of Vercel projects and environment-variable metadata; current repo project has no configured env vars, and separate `velolearnai` project is linked to another repo.
- [ ] Verify Vercel project/preview environment separation without changing production; preserve the separate `velolearnai` production project.

## P1 — Supabase safety and staging
- [ ] Review legacy `profiles` public SELECT policy and anon access to profile email before any reuse.
- [ ] Replace client-side UPDATE paths for subscription entitlements and usage quotas with trusted server-side operations.
- [ ] Review seven RLS-enabled legacy tables that currently have no policies; keep access denied until intended access is designed.
- [ ] Review Supabase security advisors, including leaked-password protection and RLS performance findings.
- [ ] Confirm intended grants for the platform-managed `rls_auto_enable` DDL event-trigger function.
- [ ] Configure staging-only Supabase URL and public key.
- [ ] Configure staging app origin and callback allowlist.
- [ ] Apply security rate-limit migration to staging only.
- [ ] Configure email delivery and templates.
- [ ] Test signup, verification, login, logout and password recovery end-to-end.
- [ ] Configure and test one social provider end-to-end.
- [ ] Test account deletion with a disposable account.
- [ ] Verify service-role key is server-only and rotate any previously exposed credential if not already rotated.

## P2 — AI learning MVP
- [ ] Compare AI providers for quality, privacy, retention, cost and age suitability.
- [ ] Obtain guardian review/approval before creating paid provider accounts or commitments.
- [ ] Implement server-side provider adapter.
- [ ] Replace placeholder chat responses with real model responses.
- [ ] Add source-grounded PDF explanation and summarisation.
- [ ] Add notes, quizzes and flashcards with validation and editing.
- [ ] Add rate limits, usage budgets, timeout and error handling.

## P3 — User-owned learning data
- [ ] Design application schema.
- [ ] Add migrations, RLS policies and cross-account tests together.
- [ ] Persist sources, sessions and learning artifacts.
- [ ] Implement export, retention and deletion.

## P4 — Learning intelligence and assessment
- [ ] Learning DNA: explicit consent, transparency and user controls.
- [ ] Knowledge graph and explainable knowledge-gap signals.
- [ ] Adaptive learning paths.
- [ ] Exam Centre and assessment workflows.
- [ ] Real progress dashboard and mistake intelligence.

## P5 — Broader ecosystem
- [ ] Video/audio/website ingestion.
- [ ] Voice and multilingual learning.
- [ ] Academy and Studio.
- [ ] Community, moderation and reporting.
- [ ] Teacher and professional workflows.

## P6 — Launch
- [ ] Accessibility, privacy, child-safety and security reviews.
- [ ] Legal/privacy documentation reviewed by qualified adults/advisers.
- [ ] Load, backup/restore and incident-response tests.
- [ ] Production release review and explicit approval.

## Completed / verified foundations
- [x] Next.js 16 / React 19 / TypeScript app foundation.
- [x] Supabase Auth integration code and protected route/API patterns.
- [x] Google/GitHub/Apple OAuth callback code; live provider round trips pending.
- [x] PDF text extraction flow.
- [x] Security remediation documented on `security/velolearn-remediation`.
- [x] Learner dashboard merged into `security/velolearn-remediation`.
- [x] GitHub CI workflow merged into `security/velolearn-remediation`; both PR #2 runs passed.
- [x] Project Control Centre documents committed on `docs/project-control-centre`; PR #3 pending review.
- [x] Supabase read-only audit completed; no database or project settings changed.

## Blocked / approval required
- Production deployments and production configuration.
- Production database changes and data deletion.
- Destructive changes to existing Supabase projects or recovery branches.
- Paid services, purchases, provider subscriptions and legal agreements.
- Any action requiring guardian ownership, consent or contractual acceptance.

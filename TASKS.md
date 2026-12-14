# VeloLearn Task Board

A checked item means verified, not merely attempted.

## P0 — Project control
- [x] Review dashboard PR #2 and verify both CI runs.
- [x] Merge PR #2 into `security/velolearn-remediation` (not `main`).
- [x] Create six Project Control Centre documents on a dedicated branch.
- [x] Read-only audit of both Supabase projects and relevant security advisors.
- [x] Read-only Vercel project/environment inventory.
- [x] Verify PR #3 GitHub Actions run 49145774266 succeeded for final PR head 3c36c0b, including type-check and end-to-end tests; matching Vercel Preview is READY. Recheck if the PR head changes.
- [x] Correct stale PR/staging references, rerun checks, review and squash-merge PR #3 into the security branch only (`fd74a97`).

- [x] Verify PR #6 CI run 49147266923 passed TypeScript and Playwright end-to-end tests; verify matching Vercel Preview succeeded.\n- [x] Final-review and squash-merge PR #6 into `security/velolearn-remediation` as `a40f11ee`; keep `main` unchanged.\n- [x] Update Project Control Centre status, tasks, roadmap, architecture and decision log for PR #6.\n\n## P1 — Staging and auth
- [x] Record newer `VeloLearn` Supabase project as preferred staging candidate (proposed only).
- [ ] Obtain approval before configuring the candidate project; keep both projects untouched meanwhile.
- [ ] Design staging env-var and callback-origin isolation.
- [ ] Review older project's public profile/email access and client-updatable entitlement/usage fields before reuse.
- [ ] Design access policies for seven legacy tables with RLS enabled but no policies.
- [ ] Review leaked-password protection and RLS advisor findings.
- [ ] Assess 32 RLS initplan warnings and five unindexed foreign keys on the older project using representative query plans; avoid speculative index/policy changes.
- [ ] Confirm intended grants for `rls_auto_enable` DDL event-trigger function.
- [ ] Apply migration to staging only after approval and recovery review.
- [ ] Configure and test email/password and one OAuth provider.
- [ ] Test account deletion with a disposable test account.
- [ ] Verify server-only service-role secret and rotate any previously exposed credential if not already rotated.

## P2 — AI learning MVP
- [ ] Compare providers for quality, privacy, retention, cost and age suitability.
- [ ] Guardian review before any paid provider account or commitment.
- [ ] Implement server-side provider adapter and task orchestration.
- [ ] Replace placeholder chat responses with real model responses after credentials are available.
- [ ] Add source-grounded PDF explanations/summaries and editable generated artifacts.
- [ ] Add rate limits, usage budgets, timeout and error handling.

## P3 — User-owned learning data
- [ ] Design application schema and migrations.
- [ ] Add RLS and cross-account tests with every user-owned table.
- [ ] Persist sources, sessions and artifacts.
- [ ] Implement export, retention and deletion.

## P4 — Learning intelligence and assessment
- [ ] Learning DNA with explicit consent and user controls.
- [ ] Knowledge graph and explainable gap signals.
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

## Verified foundations
- [x] Next.js 16 / React 19 / TypeScript app foundation.
- [x] Supabase Auth integration code and protected route/API patterns.
- [x] Google/GitHub/Apple OAuth callback code (live provider round trips pending).
- [x] PDF text extraction flow.
- [x] Security remediation committed to security branch; live staging verification pending.
- [x] Learner dashboard and CI workflow merged to security branch.
- [x] Browser-local PDF Learning Library merged to security branch with bounded validation, storage-failure handling and end-to-end tests.
- [x] Supabase and Vercel read-only audits completed; no settings/schema/data changed.
- [x] Final PR #3 CI run 49145774266 passed and the matching Preview deployment reached READY before the PR was squash-merged into the security branch.\n- [x] PR #6 preserves PDF extraction metadata and source text when AI generation succeeds, is unavailable or fails; focused extraction tests and CI passed.

## Blocked / approval required
- Production deployments/configuration and production database changes.
- Destructive changes to existing Supabase projects, data or recovery branches.
- Paid services, purchases, provider subscriptions and legal agreements.
- Any action requiring guardian ownership, consent or contractual acceptance.

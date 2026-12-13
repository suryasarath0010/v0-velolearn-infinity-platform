# VeloLearn Task Board

Update this file when work starts, finishes, or is blocked. A checked box means the result has been verified, not merely attempted.

## P0 — Immediate project foundation
- [ ] Refresh PR #2 status and latest required checks.
- [ ] Review PR #2 diff and test results; decide whether it is ready to merge into the security branch.
- [ ] Create and maintain this Project Control Centre.
- [ ] Audit both existing Supabase projects read-only; identify data, schema, project refs and current use.
- [ ] Verify Vercel project/preview environment separation without changing production.
- [ ] Decide staging strategy only after Supabase audit.

## P1 — Staging and authentication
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
- [x] Learner dashboard implementation on `feature/learning-hub`.
- [x] GitHub CI workflow on `feature/learning-hub`; run 49139476070 passed.

## Blocked / approval required
- Production deployments and production configuration.
- Production database changes and data deletion.
- Destructive changes to existing Supabase projects or recovery branches.
- Paid services, purchases, provider subscriptions and legal agreements.
- Any action requiring guardian ownership, consent or contractual acceptance.

# VeloLearn Roadmap

Milestone-based plan; not a delivery-date promise. Keep work small, verifiable and safe.

## Guiding principle
Prove a trustworthy learning loop before expanding into the full ecosystem.

## Milestone 0 — Project control and integration
- [x] Project Control Centre documentation drafted on a dedicated branch.
- [x] Learner dashboard PR #2 merged into `security/velolearn-remediation`.
- [x] PR #2 GitHub Actions checks passed.
- [x] Finalise and squash-merge PR #3 into the security branch after documentation corrections and passing checks.
- [x] Integrate the browser-local PDF Learning Library through PR #5 with storage validation and end-to-end coverage.\n- [x] Fix PDF extraction metadata preservation across AI-enabled, AI-disabled and AI-failure outcomes through PR #6; CI and Preview passed.
- [x] Preserve `main`, recovery branches and both Supabase projects.
- [x] Inspect Vercel Preview/environment metadata read-only.

**Exit:** accurate documentation, reviewed integration branch, reproducible CI, no accidental production changes.

## Milestone 1 — Staging and account verification
- [x] Read-only audit of both existing Supabase projects.
- [x] Record newer `VeloLearn` project as the preferred staging candidate (proposed; not yet configured or modified).
- [ ] Confirm guardian/account-owner approval and staging setup details before changing project settings.
- [ ] Configure isolated staging app origin and environment variables without production credentials.
- [ ] Apply rate-limit migration to staging only after approval and backup/recovery review.
- [ ] Configure email delivery and verify signup, verification, login, logout and recovery.
- [ ] Verify one social provider and disposable-account deletion.
- [ ] Confirm service-role credentials remain server-only.

## Milestone 2 — AI learning MVP
- [ ] Evaluate providers for quality, privacy, retention, cost, age suitability and regional availability.
- [ ] Obtain guardian review before paid accounts or commitments.
- [ ] Implement provider-neutral server adapter and task orchestration.
- [ ] Replace placeholder chat with real, rate-limited AI responses once credentials are approved.
- [ ] Add source-grounded PDF explanations and summaries.
- [ ] Add editable notes, quizzes and flashcards with schema validation.
- [ ] Add timeouts, retry/error states, usage budgets and cost monitoring.

## Milestone 3 — User-owned learning data
- [ ] Design application schema and migrations.
- [ ] Enable RLS on every user-owned table and private storage object.
- [ ] Add cross-account isolation tests for reads, writes and deletes.
- [ ] Persist sources, sessions and learning artifacts.
- [ ] Implement export, retention and deletion workflows.

## Milestone 4 — Learning intelligence
- [ ] Add explicit, transparent learning preferences and goals.
- [ ] Build Learning DNA with view/edit/pause/disable/export/delete controls.
- [ ] Separate self-reported understanding from demonstrated mastery.
- [ ] Add concept relationships and explainable knowledge-gap signals.
- [ ] Add user-controlled adaptive paths.

## Milestone 5 — Assessment and progress
- [ ] Build practice, quiz and assessment workflows.
- [ ] Add mistake analysis and targeted revision.
- [ ] Track real activity and validated results only.
- [ ] Build progress dashboard from stored, explainable events.

## Milestone 6 — Broader ecosystem
- [ ] Video/audio/website ingestion.
- [ ] Voice and multilingual learning.
- [ ] Academy and Studio.
- [ ] Community with moderation, reporting and privacy controls.
- [ ] Teacher, classroom and professional workflows.

## Milestone 7 — Launch readiness
- [ ] Accessibility, privacy, child-safety and security reviews.
- [ ] Qualified review of terms, privacy, retention and regional consent obligations.
- [ ] Threat model, incident response, load and reliability tests.
- [ ] Backup/restore verification.
- [ ] Guardian review of provider billing and commercial terms.
- [ ] Explicit production release approval.

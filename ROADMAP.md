# VeloLearn Roadmap

This roadmap is milestone-based, not a promise of delivery dates. Priorities may change after repository, staging, and product validation.

## Guiding principle
Deliver a small, genuinely useful and secure AI-learning experience first. Expand only after its core learning loop works reliably.

## Milestone 0 — Project control and integration
- [ ] Keep project status, decisions, architecture, security and tasks documented.
- [ ] Review PR #2 and its latest CI results.
- [ ] Integrate learner dashboard into the security integration line after review.
- [ ] Preserve `main`, recovery branches and existing Supabase projects.
- [ ] Confirm the Vercel Preview is isolated from production credentials.

**Exit criteria:** documented project state, reviewed dashboard change, reproducible CI, no accidental production changes.

## Milestone 1 — Staging and account verification
- [ ] Identify the purpose and data in both existing Supabase projects.
- [ ] Choose a staging project only after safe audit; never repurpose or delete an unknown project.
- [ ] Apply the rate-limit migration to staging only.
- [ ] Configure staging callback origins and email delivery.
- [ ] Verify email/password signup, verification, login, logout and password recovery.
- [ ] Verify one social provider end-to-end.
- [ ] Test account deletion with a disposable test account.
- [ ] Confirm server-only secrets remain server-side.

**Exit criteria:** repeatable staging auth flows and tested security boundaries.

## Milestone 2 — AI learning MVP
- [ ] Choose an AI provider and document privacy, cost, age, regional and retention implications.
- [ ] Implement a provider-neutral server-side model adapter.
- [ ] Replace placeholder chat replies with real, rate-limited AI responses.
- [ ] Add clear loading, error, retry and usage states.
- [ ] Add source-grounded PDF explanations and summaries.
- [ ] Add generated notes, quizzes and flashcards with user review/edit controls.
- [ ] Add abuse prevention, usage limits and cost monitoring.

**Exit criteria:** a learner can ask a question or provide a PDF and receive useful, grounded AI learning help without fabricated results.

## Milestone 3 — User-owned learning data
- [ ] Design application tables and migrations.
- [ ] Enable RLS on every user-owned table.
- [ ] Add cross-account isolation tests for reads, writes and deletes.
- [ ] Persist learning sessions, saved sources and generated artifacts.
- [ ] Add export and deletion workflows.
- [ ] Define retention and provider-data minimisation.

**Exit criteria:** user data is isolated, explainable, exportable and deletable.

## Milestone 4 — Learning intelligence
- [ ] Build transparent learning preferences and goals.
- [ ] Add learner-controlled Learning DNA with view, edit, pause, disable, export and delete.
- [ ] Distinguish self-reported understanding from demonstrated mastery.
- [ ] Add concept relationships and knowledge-gap signals.
- [ ] Build adaptive learning paths with user control.

**Exit criteria:** recommendations are explainable and users control the data behind them.

## Milestone 5 — Assessment and progress
- [ ] Build quizzes and practice sessions.
- [ ] Add exam/assessment creation and marking workflows.
- [ ] Track real activity and mastery without invented streaks or scores.
- [ ] Add mistake analysis and targeted revision.
- [ ] Build a progress dashboard grounded in stored events.

**Exit criteria:** progress indicators reflect actual learner activity and validated assessment results.

## Milestone 6 — Broader platform
- [ ] Add video, audio and website ingestion.
- [ ] Add voice and multilingual learning.
- [ ] Build Academy and Studio workflows.
- [ ] Add community features with moderation, reporting and privacy controls.
- [ ] Add teacher, classroom and professional learning workflows.

**Exit criteria:** each feature has a real user need, safety review, moderation plan and tested implementation.

## Milestone 7 — Launch readiness
- [ ] Privacy, child-safety, accessibility and security reviews.
- [ ] Terms, privacy policy, data retention and consent flows reviewed by qualified adults/advisers.
- [ ] Production threat model and incident-response plan.
- [ ] Load, reliability, backup and recovery testing.
- [ ] Provider billing and commercial terms reviewed by a parent/guardian before any commitment.
- [ ] Production release checklist and explicit approval.

**Exit criteria:** launch is deliberate, compliant for intended regions/audiences, observable and recoverable.

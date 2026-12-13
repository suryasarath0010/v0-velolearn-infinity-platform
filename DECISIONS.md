# VeloLearn Decision Log

Record durable product and engineering decisions here. New decisions should include date, context, decision and consequences. Revisit only when evidence or requirements change.

## D-001 — Universal learning audience
**Date:** 2026-12-13  
**Decision:** VeloLearn serves school students, university learners, teachers, professionals, researchers and lifelong learners globally; it is not restricted to one board or curriculum.  
**Consequence:** Build a focused MVP, but avoid hard-coding a single curriculum or country into core architecture.

## D-002 — Provider-neutral AI orchestration
**Date:** 2026-12-13  
**Decision:** VeloLearn owns orchestration, UX, learning logic and user data. AI providers are replaceable inference services behind an adapter.  
**Consequence:** No provider is selected or paid for yet. Evaluate privacy, quality, cost, age requirements, regional availability and retention before choosing.

## D-003 — Honest feature status
**Date:** 2026-12-13  
**Decision:** Prototypes and planned features must be labelled honestly. No fabricated usage, progress, mastery or AI results.  
**Consequence:** Demo data must be visibly identified; metrics must derive from real events.

## D-004 — Learning DNA is user-controlled
**Date:** 2026-12-13  
**Decision:** Learning DNA may use explicit preferences and learning activity only with transparency and meaningful user controls. Users should be able to view, edit, pause, disable, export and delete it. Do not infer sensitive traits.  
**Consequence:** Distinguish self-reported understanding from demonstrated mastery and minimise data sent to AI providers.

## D-005 — Secure-by-default user data
**Date:** 2026-12-13  
**Decision:** Every future user-owned database table and storage object must ship with RLS/ownership policies and cross-account isolation tests.  
**Consequence:** No application data persistence until schema, access policies and tests are reviewed together.

## D-006 — Staging before production
**Date:** 2026-12-13  
**Decision:** Validate migrations, auth, callbacks, email, RLS and account deletion in a separate staging environment before production.  
**Consequence:** Existing Supabase projects must be audited before repurposing; do not delete or modify unknown projects.

## D-007 — Protected release boundaries
**Date:** 2026-12-13  
**Decision:** Use feature branches and pull requests. Preserve `main` and recovery branches. Production deployment/settings, production database changes, destructive actions and paid commitments require explicit approval; contractual and billing decisions require parent/guardian involvement.  
**Consequence:** Automation may test and prepare changes, but must stop before protected actions.

## D-008 — pnpm is the package manager
**Date:** 2026-12-13  
**Decision:** Use pnpm and the committed `pnpm-lock.yaml` as the dependency source of truth.  
**Consequence:** CI uses frozen lockfile installs; do not reintroduce a competing npm lockfile.

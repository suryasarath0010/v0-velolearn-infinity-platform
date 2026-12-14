# VeloLearn Decision Log

Record durable decisions with date, context, choice and consequences.

## D-001 — Universal learning audience
**Date:** 2026-12-13  
**Decision:** Serve students, teachers, professionals, researchers and lifelong learners globally.  
**Consequence:** Avoid hard-coding one curriculum or country into core architecture.

## D-002 — Provider-neutral AI orchestration
**Date:** 2026-12-13  
**Decision:** VeloLearn owns orchestration, UX, learning logic and user data; models are replaceable inference services.  
**Consequence:** No provider selected or paid for yet. Evaluate privacy, quality, cost, age, region and retention.

## D-003 — Honest feature status
**Date:** 2026-12-13  
**Decision:** Prototypes and planned features must be labelled honestly; no fabricated usage, progress, mastery or AI results.

## D-004 — User-controlled Learning DNA
**Date:** 2026-12-13  
**Decision:** Learning DNA uses transparent, user-controllable data; users can view, edit, pause, disable, export and delete it. Do not infer sensitive traits.

## D-005 — Secure-by-default user data
**Date:** 2026-12-13  
**Decision:** Every future user-owned table/storage object ships with RLS/ownership policies and cross-account isolation tests.

## D-006 — Staging before production
**Date:** 2026-12-13  
**Decision:** Validate migrations, auth, callbacks, email, RLS and deletion in a separate staging environment.

## D-007 — Protected release boundaries
**Date:** 2026-12-13  
**Decision:** Use feature branches and PRs. Preserve `main` and recovery branches. Production changes, destructive actions and paid commitments require approval; guardian handles contractual/billing decisions.

## D-008 — pnpm is the package manager
**Date:** 2026-12-13  
**Decision:** `pnpm-lock.yaml` is authoritative; CI uses frozen lockfile installs.

## D-009 — Preferred staging candidate (proposed)
**Date:** 2026-12-13  
**Context:** Read-only audit found the newer `VeloLearn` project has no application tables, Auth users, storage buckets or recorded migrations, while the older project contains a legacy schema and one Auth account.
**Decision:** Owner preference is to use newer project `VeloLearn` (`hogtzpclamgriozgifbr`) as the staging candidate.
**Consequence:** This is a proposed designation only. No project settings, schema, data, branches or migrations may be changed until explicit approval. The older project remains intact and under investigation.
\n## D-010 — Preserve source extraction independently of AI generation\n**Date:** 2026-12-14  \n**Decision:** PDF extraction is a successful, independently useful result even when AI study-pack generation is unavailable or fails. Keep bounded extraction metadata in all completion outcomes and distinguish document-only results from generated study packs.  \n**Consequence:** The Learning Library can continue to save verified PDF extraction data as AI providers are added; failures must be reported honestly without discarding source text.\n
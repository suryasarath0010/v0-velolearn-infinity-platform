# VeloLearn Architecture

This document describes the observed repository architecture and the intended direction. Proposed components are clearly marked; do not assume they already exist.

## Product boundaries
VeloLearn owns the learning experience, orchestration, product logic, user data and safety controls. External AI models provide model inference only. The product should support multiple providers without coupling core learning logic to one vendor.

## Current implementation
- **Web application:** Next.js 16 App Router, React 19, TypeScript and Tailwind CSS 4.
- **UI:** `app/` routes and `components/` feature components.
- **Application logic:** `lib/`.
- **Authentication:** Supabase Auth using `@supabase/ssr` and `@supabase/supabase-js`.
- **Session protection:** `proxy.ts` refreshes sessions and gates protected routes; server pages/routes re-check identity.
- **API routes:** `app/api/`, including PDF processing at `POST /api/neural-engine` and account deletion at `POST /api/account/delete`.
- **PDF processing:** `unpdf` extracts selectable PDF text under configured upload/page limits. A bounded extraction-summary helper preserves page/word counts and a 2,000-character preview in both AI-disabled and AI-enabled completion events; successful extraction is also returned when optional AI study-pack generation fails. Focused tests cover whitespace normalization and preview truncation.
- **Database:** currently no application data model. The only migration in the security baseline creates `public.security_rate_limits` and a restricted rate-limit RPC.
- **Chat storage:** browser-local prototype data only; not a durable or secure cross-device data store.
- **Learning Library:** browser-local metadata and bounded text previews from extracted PDFs. Entries are validated, capped and cleared during sign-out/account deletion; they are not server-persisted or synced across devices.
- **Hosting/CI:** Vercel Preview and GitHub Actions CI are present.

## Current request flow
1. Browser requests a Next.js route.
2. `proxy.ts` refreshes the Supabase session and applies route protection/security headers.
3. Protected server pages and APIs independently verify the signed-in user.
4. API handlers validate inputs, enforce limits where configured, and return no-store responses for sensitive operations.
5. PDF extraction returns extracted text/metadata; it does not yet invoke an AI model. The extraction result is kept independent from optional AI generation so an AI error does not discard successfully extracted source text.

## Intended AI architecture (proposed)
- Browser sends a typed task to a VeloLearn server endpoint.
- Server authenticates the user, validates input, applies quotas/rate limits and checks permissions.
- A provider-neutral adapter selects a configured AI provider using server-side credentials.
- A task layer handles tutoring, source-grounded answers, summaries, quiz generation and feedback.
- Outputs include provenance/source references where applicable and are stored only when the user requests or the product flow requires it.
- Provider errors, timeouts, token limits, retries and usage costs are handled centrally.
- Model credentials never reach the browser.

## Intended data architecture (proposed)
Create application tables only alongside migrations, RLS policies and isolation tests. Likely domains include:
- profiles and explicit learning preferences;
- source metadata and private uploaded files;
- learning sessions and messages;
- generated artifacts (notes, quizzes, flashcards);
- assessment attempts and results;
- learning events and user-controlled mastery signals.

Every user-owned row must have a verified owner relationship and RLS policies. Server code must derive the user ID from a verified session, never trust a client-supplied owner ID. Storage buckets must use private access and ownership-scoped policies.

## Trust boundaries
- Browser input and client-provided IDs are untrusted.
- Public Supabase URL and publishable/anon key are public identifiers, not authorization.
- Supabase service-role key and AI provider keys are server-only secrets.
- AI output is untrusted content: validate structured output, escape rendered content, and do not execute model-generated code or instructions.
- Uploaded documents are untrusted: validate type/size, process safely, and defend against prompt injection in retrieved content.
- External provider requests should minimise personal data.

## Environments
- Local development and automated tests use test credentials/fixtures only.
- Staging uses a separate Supabase project, separate secrets and staging callback origins.
- Production is isolated from previews and staging. No preview should inherit production service-role or AI secrets by default.

## Reliability and observability
- Use structured, redacted logs; never log tokens, passwords, private document text or secret values.
- Apply per-user and global rate limits, bounded uploads, timeouts and cost budgets.
- Track service health and error rates without hidden behavioural profiling.
- Backups, restore tests and migrations are required before production data launch.

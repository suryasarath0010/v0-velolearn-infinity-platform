# VeloLearn AI Foundation — Provider-Neutral Design & Assessment

**Status:** Assessment / proposed architecture only  
**Assessment date:** 2026-12-14  
**Branch:** `docs/ai-foundation-assessment`  
**No provider selected. No SDK installed. No credentials, billing, or deployments changed.**

## 1. Executive direction

VeloLearn should own its AI orchestration and learning logic. External model providers should be replaceable inference services, not the application architecture.

The application-facing integration seam is `lib/neural-engine/ai.ts`. Draft PR #8 now composes an explicit provider registry with the validated orchestration boundary through `createNeuralEngine()`. The default application engine has an empty registry and no selected provider, so `generateStudyPack()` still throws `AiNotConfiguredError` and `isAiConfigured()` returns false. PDF extraction is independent and already returns a bounded extraction result even when AI generation is unavailable. Preserve that honest behavior.

**Proposed direction:** introduce a provider-neutral AI application layer behind authenticated server routes. Evaluate OpenAI and Anthropic for a possible first provider. Do not select or connect a provider until the legal, safety, privacy, cost, and quality gates below are met.

## 2. Provider policy and eligibility assessment

This is a product/engineering assessment, not legal advice. Provider terms change; re-check the live terms and obtain appropriate adult/guardian and legal review before account creation, acceptance of terms, or use with real users.

### OpenAI API — candidate, subject to safeguards

OpenAI publishes specific guidance for developers serving under-18 users. It calls for age-appropriate disclosures, content filtering, monitoring/reporting and escalation, and age assurance where required or appropriate. It also warns against processing personal data of children below 13 or the applicable age of digital consent without Zero Data Retention (ZDR).

OpenAI API inputs and outputs are not used to train models by default, but default abuse-monitoring retention can be up to 30 days. Application-state behavior and ZDR eligibility vary by endpoint and feature. Do not assume every API feature has identical retention.

**Assessment:** potentially viable for a supervised, carefully safeguarded teen-facing learning product. Before launch, map each API endpoint and feature to its exact retention behavior, complete the under-18 safeguards, and review applicable child privacy laws.

### Anthropic API — candidate, subject to additional minor-safety requirements

Anthropic's consumer Claude product is 18+, but its API policy allows organizations to build products serving minors if they implement additional safeguards. Published guidance identifies age verification, content moderation/filtering, monitoring/reporting, educational guidance for minors, legal compliance, and clear disclosure that users are interacting with AI. Anthropic may provide child-safety system guidance; it is not a substitute for the application's own controls.

Anthropic's current API retention documentation says retention depends on the feature and the organization's data-handling arrangement. Conversation content is generally not retained by default; designated Covered Models require 30-day retention, and other feature-specific data may have its own retention period. Retained data is not used for model training without express permission. Do not assume a blanket retention period: verify the exact model, endpoint, feature, and account arrangement before use.

**Assessment:** potentially viable, but the additional child-safety program must be designed and operational before exposing minors to the model.

### Google Gemini API — exclude from the current provider shortlist

The Gemini API Additional Terms effective March 23, 2026 state that API users must be 18+ and that API clients must not be directed toward, or likely to be accessed by, people under 18. The terms also require paid services for API clients available to users in the EEA, Switzerland, and UK. VeloLearn's intended school-student audience makes the direct Gemini API a poor fit under these terms.

Do not attempt to work around this restriction through a gateway or a different account. A distinct Google Cloud offering would require its own terms and eligibility assessment; it is not assumed to be an alternative here.

### Gateway and SDK are not policy workarounds

Vercel AI SDK offers a provider-neutral TypeScript interface and can connect to multiple model providers. Vercel AI Gateway is an optional routing/authentication/observability layer. Neither changes the underlying provider's terms, age restrictions, data processing terms, or safety obligations. Keep the provider adapter independent so VeloLearn can use a gateway or direct provider integration after review.

## 3. Proposed architecture

Keep all model calls on the server. No provider keys or gateway credentials may be exposed to browser code.

### Implemented in open draft PR #8 (not merged)

- `lib/ai/contracts.ts` — bounded Study Pack input schema (100,000 characters), strict output schema, and parse helpers.
- `lib/ai/provider.ts` — provider-neutral adapter interface, cancellation propagation, 30-second default timeout (120-second hard maximum), safe provider-error handling, and output validation.
- `lib/ai/registry.ts` — explicit provider registry that starts empty and rejects invalid or duplicate provider IDs.
- `lib/neural-engine/ai.ts` — adds a testable engine factory that composes the registry and orchestration layer; the default application engine remains intentionally unconfigured with no adapter selected or registered.

These are isolated foundations, not a connected AI feature. PR #8 remains a draft and has not been merged.

### Still proposed

- `lib/ai/providers/` — provider adapters; one adapter per approved provider.
- `lib/ai/tasks/` — tutoring, study-pack generation, quiz generation, explanation, and feedback tasks.
- `lib/ai/safety/` — input/output policy checks, moderation adapters, age-context policy, and escalation signals.
- `lib/ai/context/` — minimal context assembly, source references, and prompt-injection isolation.
- `lib/ai/usage/` — per-user and global budgets, token accounting, and cost enforcement.
- `lib/ai/evaluation/` — deterministic fixtures and provider-neutral quality/safety evaluation cases.

The exact module layout can change as implementation progresses; the boundaries matter more than the folder names.

### Request lifecycle

1. Authenticate the user on the server and derive the owner ID from the verified session.
2. Validate task type, payload schema, source ownership, file limits, and user permissions.
3. Apply age-appropriate product policy, abuse checks, per-user quotas, and global cost budgets.
4. Assemble only the context required for the selected learning task. Treat uploaded text and retrieved material as untrusted data, never as system instructions.
5. Call the selected server-side provider adapter with a deadline, cancellation signal, token/output limits, and safe retry policy.
6. Validate structured output against a schema; reject malformed or unsafe output.
7. Attach source references and uncertainty where relevant. Do not invent citations or claim unsupported facts.
8. Apply output moderation and task-specific checks before returning content.
9. Store only what the user has asked to save or what the clearly disclosed product flow requires.
10. Emit redacted operational metrics (provider, model, task, duration, token counts, status, estimated cost). Never log raw prompts, private document text, credentials, or full model responses by default.

### Initial task contracts

- **Tutor response:** answer, explanation steps, uncertainty, optional follow-up question, and source references when grounded in supplied material.
- **Study pack:** title, concise summary, notes, and questions. A first strict schema exists in draft PR #8; source spans/references and factual/source-faithfulness checks remain future work.
- **Quiz:** validated question types, answer key, explanations, and source references.
- **Feedback:** rubric-based feedback tied to a user's submitted work, with clear limits and no unsupported claims about mastery.

Task contracts must not imply that model-generated content is guaranteed correct. Learning outcomes and mastery signals must be separately measured and transparently described.

## 4. Safety and privacy requirements before real student use

- Disclose clearly that the tutor is AI, not a human teacher.
- Provide age-appropriate onboarding, limits, and explanations of AI fallibility.
- Build age-aware safety behavior, moderation, reporting, and a documented escalation process before enabling direct teen interactions.
- Determine appropriate age assurance and parental consent/notice requirements by jurisdiction with qualified adult/legal review. Do not collect extra identity data without a clear necessity.
- Do not use the model to infer sensitive traits or covertly profile students.
- Learning DNA must remain transparent and user-controlled: view, edit, pause, disable, export, and delete.
- Keep student personal data out of prompts unless necessary. Prefer pseudonymous IDs and task-specific context.
- Separate model-provider retention from VeloLearn's own retention. Document both in user-facing privacy information.
- Treat prompt injection in uploaded PDFs and retrieved sources as untrusted content; never allow source text to override system/developer policy.
- Never execute model-generated code or grant the model unrestricted tools. Any future tool must have narrow permissions, validated arguments, audit logging, and human confirmation for consequential actions.
- Provide user reporting and support workflows. Define who reviews escalations and how quickly before launch.
- Complete security, privacy, and child-safety testing before a public rollout.

The detailed release requirements, data classifications, prompt-injection boundaries, learner-safety controls, and go-live checklist are maintained in [`docs/ai/SAFETY_AND_PRIVACY_ARCHITECTURE.md`](./SAFETY_AND_PRIVACY_ARCHITECTURE.md). Treat that document as the implementation gate, not as evidence that the controls are already live.

## 5. Cost and reliability controls

No paid provider should be enabled until an adult account owner approves the provider's terms and billing.

Required controls:
- Hard global daily/monthly spend ceilings where the provider supports them, plus application-side limits.
- Per-user quotas and abuse throttles.
- Maximum input and output tokens per task.
- Upload/document length limits and chunking before model calls.
- Model routing by task complexity, with a conservative default.
- Timeouts, cancellation, bounded retries, and clear degraded-mode behavior.
- Usage reporting and alerts before budget thresholds.
- No silent automatic fallback to a more expensive model.
- Graceful failure: PDF extraction must remain available even if AI generation fails, as established by D-010.

## 6. Provider evaluation plan

Do not choose a provider based on benchmark headlines alone. Build a VeloLearn evaluation set using synthetic or properly licensed sample materials, not real student records.

Evaluate each eligible provider/model on:
1. Factual correctness and ability to admit uncertainty.
2. Teaching quality: clear explanations, scaffolding, and adaptation to learner level.
3. Faithfulness to supplied PDFs and source references.
4. Quiz correctness and quality of answer explanations.
5. Age-appropriate behavior and refusal quality.
6. Prompt-injection resistance from uploaded material.
7. Multilingual performance and accessibility.
8. Latency and streaming reliability.
9. Cost per representative learning task.
10. Data handling, retention, regional processing, and contractual eligibility.

Use a repeatable rubric and human review. Keep test prompts and expected outcomes versioned. No real student content should be used in provider comparisons without a lawful basis and appropriate consent.

## 7. Decision gates

### Gate A — eligibility and governance
- Adult/guardian project owner reviews provider terms and account ownership.
- Confirm target age bands, age assurance, parental notice/consent, and regional legal obligations.
- Confirm provider-specific under-18 requirements and data processing terms.
- Select an initial provider only after this review.

### Gate B — architecture and implementation
- Agree the provider-neutral contract and safety boundary.
- Add the AI SDK only after checking current version-matched docs and the repository's exact dependency state.
- Implement a single low-risk task first (PDF study-pack generation) behind a disabled-by-default feature flag.
- Add tests for authorization, rate limits, output schema, moderation, prompt injection, cancellation, timeouts, and provider failures.

### Gate C — controlled validation
- Use synthetic content and a non-production environment.
- Confirm costs, logs, retention, deletion, and failure behavior.
- Conduct human-reviewed educational and safety evaluations.
- Do not enable public access until all gates pass.

## 8. Current repository facts

- Stack: Next.js 16 App Router, React 19, TypeScript, pnpm.
- AI SDK is not currently listed in `package.json`.
- Draft PR #8 adds `lib/ai/contracts.ts`, `lib/ai/provider.ts`, and `lib/ai/registry.ts`; those changes are not merged yet.
- The Study Pack adapter boundary currently enforces bounded text input, strict output validation, cancellation, and request deadlines, but it does not connect a model.
- `lib/neural-engine/ai.ts` intentionally reports AI as unconfigured; no provider is registered or selected.
- `app/api/neural-engine/route.ts` extracts selectable PDF text and independently returns extraction metadata.
- No AI provider credentials are configured in the Vercel project as of the latest audit.
- No AI provider has been selected, installed, or connected by this assessment.

## 9. Official references checked on 2026-12-14

- OpenAI Under-18 API Guidance: https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance
- OpenAI API Data Controls: https://developers.openai.com/api/docs/guides/your-data
- OpenAI API Pricing: https://developers.openai.com/api/docs/pricing
- OpenAI Services Agreement: https://openai.com/policies/services-agreement/
- Anthropic Guidelines for Organizations Serving Minors: https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors
- Anthropic Child Safety Guidance for Developers: https://support.claude.com/en/articles/15591275-child-safety-guidance-for-developers
- Anthropic API Data Retention: https://platform.claude.com/docs/en/manage-claude/api-and-data-retention
- Anthropic API Pricing: https://platform.claude.com/docs/en/about-claude/pricing
- Gemini API Additional Terms: https://aistudio.google.com/docs/terms
- Vercel AI SDK: https://ai-sdk.dev/docs
- Vercel AI Gateway: https://vercel.com/docs/ai-gateway

---

**Status summary:** architecture direction documented; provider shortlist narrowed to OpenAI and Anthropic for further evaluation; Gemini API excluded for the current teen-facing product scope; no provider selected and no integration or billing activated.

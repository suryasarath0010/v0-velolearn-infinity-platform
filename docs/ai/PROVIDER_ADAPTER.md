# AI Provider Adapter Contract

VeloLearn currently has no connected AI provider. This document describes the
server-side seam implemented in `lib/ai/provider.ts`.

## Contract

An adapter implements `AiProvider`:

- A stable, non-secret provider identifier.
- A `generateStudyPack` method accepting bounded extracted document text and
  an `AbortSignal`.
- A requirement to respect cancellation and return untrusted structured data.
- No credentials or provider-specific objects exposed to browser code.

`createNeuralEngine(registry, selectedProviderId)` composes the explicit registry
with the shared orchestration boundary. A provider must be both registered and
explicitly selected. The application's default engine uses an empty registry
and selects no provider, so `isAiConfigured()` remains false and
`generateStudyPack()` continues to return an honest unconfigured error.

The shared `generateStudyPackWithProvider` orchestration boundary:

1. Supplies a separate system-level safety instruction string to the adapter.
   Learner document text remains a distinct untrusted input and must never be
   concatenated into or allowed to override that policy.
2. Rejects requests that were already cancelled.
2. Validates and bounds document text before calling an adapter (100,000
   characters maximum). The PDF route preserves extraction results and returns
   a clear length-limit warning when a document exceeds this AI-task limit.
3. Enforces a 30-second default deadline and a hard 120-second maximum.
4. Passes a combined cancellation signal to the adapter and rejects late output.
5. Converts invalid input and provider failures to generic application errors
   so raw schema issues, provider messages, and account details are not returned
   to the UI.
6. Validates the returned value using the strict Study Pack schema in
   `lib/ai/contracts.ts`. Individual fields and collections are bounded,
   the complete payload is capped by the active server-resolved plan, and a
   platform-wide 100,000-character ceiling remains in force.

Malformed, unexpectedly large, or unexpected provider output is rejected rather
than passed to the UI. Provider-specific SDK objects must be converted to the
shared contract by the adapter. The aggregate cap protects payload size.

## Safety and evaluation foundation

- `lib/ai/safety.ts` defines a provider-neutral, age-appropriate Study Pack
  policy. It explicitly treats document contents as untrusted reference data,
  rejects embedded attempts to override the assistant's instructions, avoids
  unsupported claims, and disallows dangerous actionable guidance.
- The policy is passed as a separate `systemInstruction` field. A future
  provider adapter must map it to the provider's highest-priority supported
  instruction channel; merely placing it next to user text is insufficient.
- `lib/ai/evaluation.ts` provides transparent, deterministic lexical-overlap
  and content-completeness signals. It flags low overlap, very short source or
  output, and missing practice questions.
- These lexical checks are advisory heuristics only. They do not prove
  factuality, detect every prompt injection, classify unsafe content, or
  replace provider moderation, red-team testing, expert review, or citations.
- Synthetic tests exercise the safety-policy handoff and evaluation flags.
  No real learner documents or external provider calls are used.

Malformed, unexpectedly large, or unexpected provider output is rejected rather
than passed to the UI. Provider-specific SDK objects must be converted to the
shared contract by the adapter. Provider moderation and a stronger evaluation
suite remain mandatory before a real provider or learner pilot is enabled.

## Subscription entitlements

`lib/entitlements/catalog.ts` is the central server-side source for initial
Study Pack output allowances:

| Plan ID | Maximum output characters per generation |
| --- | ---: |
| Free | 8,000 |
| Plus | 20,000 |
| Pro | 50,000 |
| Ultra | 100,000 |

These are provisional engineering defaults, not published prices or a promise
that paid plans are available. The provider boundary defaults to Free. A future
server-side subscription lookup may pass a higher allowance only after it
verifies the learner's active subscription with a trusted billing record.
Browser-supplied plan IDs must never be trusted. Billing integration, monthly
usage budgets, daily quotas, and feature entitlements are not implemented.

## Not implemented yet

- No provider is registered or selected.
- No provider SDK, credentials, gateway, billing, or API calls are configured.
- No retries, automatic failover, token accounting, or provider-specific
  moderation are claimed by this seam.
- The existing Neural Engine intentionally remains in its unconfigured state.
- A timed-out adapter receives an aborted signal, but adapters must honor that
  signal to stop their underlying network work.

Before connecting a provider, VeloLearn needs an approved provider decision,
adult/guardian and legal review for the intended under-18 audience, server-only
credential configuration, privacy review, and provider-specific safety
controls. Provider terms must not be bypassed through an intermediary.

## Tests

Synthetic tests cover bounded input validation, strict output validation,
separate safety-policy handoff, lexical evaluation signals, cancellation before
and during adapter execution, enforced timeout behavior, sanitized provider
failures, invalid timeout settings, explicit registry selection, and the
application's unconfigured default.


## Source intelligence and citation foundation

The first source-linking layer is implemented in `lib/ai/source-intelligence.ts`.
The Study Pack contract can carry bounded evidence quotations, each attached to
a summary, note, or question. The application resolves each quotation against
the exact extracted PDF text and computes its character offsets itself; it
never trusts provider-supplied offsets or page numbers.

The route returns a `sourceIntelligence` object with one link status per
generated item:

- `linked`: at least one exact quotation was found in the extracted source.
- `unlinked`: no exact quotation was supplied or the supplied quotation could
  not be found.

Invalid or fabricated quotations are counted and do not become citations.
Repeated matches are represented as separate references. Source IDs are stable
for the same extracted text and offsets.

**Important limitation:** an exact text match proves only that the quoted
passage exists. It does not prove that the generated claim is fully supported,
accurate, or complete. These labels are therefore text-link statuses, not
truth or factuality scores. Offsets refer to the joined extracted text. The
page-aware PDF extraction map preserves original one-based page positions.


## Page-aware PDF citations

PDF extraction now uses unpdf's per-page text mode and constructs the exact
joined source text sent to the AI alongside one-based page spans. When a
provider returns a source quotation, the server verifies it against that exact
text and attaches every original PDF page whose extracted text overlaps the
verified quotation. The browser displays those page numbers and extracted-text
positions.

Blank pages remain in the page map so page numbering does not drift. A
quotation that crosses a page boundary can reference both pages. If a
quotation is found in the joined text but cannot be mapped to a non-empty page
span, the UI says the page is unavailable rather than guessing.

This is still exact-quotation provenance, not semantic fact checking. PDF text
extraction can omit scanned/image-only content or have reading-order issues;
the citation only identifies where the extracted quote appeared.


## Claim-level evidence traceability

The Study Pack contract supports bounded `claimEvidence` entries for individual
summary and note claims. Each entry contains:

- the target summary or note index;
- an exact `claimText` substring that must appear in that generated item;
- an exact source quotation that the server resolves against extracted PDF text.

The server returns `claimGrounding` with an evidence-link status, the verified
source quotation and PDF page, and a transparent lexical-overlap review signal.
Claims absent from their generated item or quotations absent from the source
are unlinked. Weak lexical overlap is flagged for review.

**This is traceability, not semantic entailment.** Even a high lexical overlap
does not prove that the cited passage logically supports the claim. The system
does not label claims as factually true or "supported". Semantic entailment
evaluation, contradiction detection, calibrated confidence, and expert review
remain future work and are required before treating claim verification as a
reliable factuality control.


## Semantic verification readiness and benchmark harness

A provider-neutral verifier contract and offline benchmark harness are present
in:

- `lib/ai/claim-verification.ts`
- `lib/ai/claim-verification-benchmark.ts`
- `lib/ai/claim-verification-evaluation.ts`

The verifier verdict vocabulary is `entailed`, `contradicted`, and
`insufficient_evidence`. The current default verifier always abstains. Even a
test verifier that returns "entailed" is not promoted: a configured verifier
must first pass a separately reviewed, representative benchmark and safety
review. The current assessment therefore remains `review_required`.

The versioned synthetic smoke set (`synthetic-smoke-v2`) contains 20 cases
across paraphrase, negation, numeric values and units, temporal facts, causal
claims, quantifier scope, unsupported details, and conflicting source evidence.
Each case has a short annotation note. The scoring harness reports per-class
precision/recall/F1, macro-F1, an abstention-aware confusion matrix, accuracy on
non-abstained examples, and coverage. Abstentions reduce coverage and are
counted against recall for their gold class; they are never counted as correct.

This remains a synthetic engineering fixture, not an expert-labelled dataset.
Its labels are not evidence of model quality. Before evaluating or selecting a
real verifier, VeloLearn needs a held-out, expert-labelled dataset with multiple
reviewers, documented adjudication, curriculum and language coverage, hard
negatives, prompt-injection cases, and privacy review. Keep development and
held-out test splits separate; do not tune thresholds against the final test set.

No semantic model, provider SDK, credentials, or external calls are enabled.
A real verifier requires a representative expert-labelled dataset, adversarial
and multilingual cases, calibration and error analysis, privacy/safety review,
and adult/guardian approval for any provider or live learner data. Until then,
VeloLearn must continue to label these claims as requiring review.


## Benchmark governance and dataset readiness

The current benchmark is versioned as `synthetic-smoke-v2` and contains 20
synthetic cases across seven reasoning categories. It is intended only to test
metric computation and selected edge-case wiring. It is not a representative
or expert-labelled evaluation set and must not be used to advertise accuracy.

A real benchmark should be built from appropriately licensed, privacy-reviewed
material with personal data removed. Qualified subject-matter reviewers should
label each claim-source pair independently, record rationales, and adjudicate
disagreements. The dataset should include curriculum and age-band coverage,
multilingual examples, source contradictions, negation, numerical/unit/date
conflicts, causal and scope errors, unsupported details, and adversarial
document instructions. Keep a development split separate from a held-out test
split; freeze the test split before model selection and threshold tuning.

Report per-class precision, recall and F1, macro-F1, confusion matrices,
abstention rate, coverage, and subgroup performance. Inspect false-entailment
errors separately: a verifier that confidently marks unsupported claims as
entailed is particularly risky. No model is eligible for learner-facing use
based on this synthetic suite alone.

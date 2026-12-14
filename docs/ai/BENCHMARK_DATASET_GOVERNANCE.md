# Benchmark Dataset Governance

## Current implementation

`lib/ai/benchmark-dataset.ts` provides a versioned, provider-neutral data
contract, reviewer workflow primitives, and bounded JSON import/export. It is
a library foundation, not a hosted annotation application.

A dataset records:
- a stable dataset ID and semantic version;
- a declared rights basis (synthetic, public domain, open licence, or written permission);
- privacy-review state;
- cases assigned to development, validation, or test splits;
- source-group IDs so related passages cannot leak across splits;
- independent reviewer annotations with rationales and timestamps;
- a separate adjudication record for disagreements.

## Workflow operations

- `addBenchmarkAnnotation` appends one annotation per reviewer per case and moves a draft into review.
- `adjudicateBenchmarkCase` requires at least two annotations and an adjudicator who did not annotate the case.
- `freezeBenchmarkDataset` requires a separate privacy-review record and adjudication for every test case.
- Frozen datasets are immutable through these workflow functions.
- JSON import is size-bounded, schema-strict, and rejects unknown fields.
- JSON export is allowed only after full schema and governance validation.

These functions validate the supplied reviewer identifiers and records; they do
not authenticate a person or establish that a reviewer is qualified. A future
server endpoint must authenticate and authorize reviewers independently and
must derive reviewer IDs from trusted session state, never from request bodies.

## Governance rules enforced in code

- Case IDs and annotation IDs are unique.
- The same reviewer cannot submit multiple independent annotations for one case.
- Disagreements require adjudication by someone who did not annotate the case.
- Adjudication must cite at least two existing annotation IDs.
- A source group cannot be spread across different dataset splits.
- A frozen dataset requires a completed privacy review and freeze timestamp.
- Frozen test cases require adjudication.

## What this does not prove

Schema validation cannot determine whether a source is actually licensed,
whether personal information was fully removed, whether a reviewer is qualified,
or whether a label is correct. Those require real-world review and evidence.
Reviewer IDs should be opaque identifiers, never names or email addresses.
Do not place student records, account data, private classroom submissions,
or other personal data in benchmark fixtures.

The current 20-case synthetic smoke benchmark remains separate. It is not
automatically converted into a reviewed dataset, and its scores are not
evidence of model quality.

## Not implemented

- No database tables or storage are created.
- No annotation or adjudication UI exists.
- No reviewer accounts or permissions are provisioned.
- No audit log or durable dataset registry exists.
- No actual expert-labelled or learner-derived examples are included.
- No model training, threshold tuning, or verifier activation is performed.

Before a real dataset is populated, obtain appropriate adult/account-owner
oversight, confirm source rights, complete privacy review, define reviewer
qualification and adjudication procedures, and keep the final test split
access-controlled and untouched during model selection.

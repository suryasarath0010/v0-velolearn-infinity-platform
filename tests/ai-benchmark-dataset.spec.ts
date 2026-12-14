import { expect, test } from "@playwright/test";
import { validateBenchmarkDataset } from "../lib/ai/benchmark-dataset";

const baseCase = {
  caseId: "case-001",
  sourceGroupId: "source-001",
  split: "development",
  language: "en",
  category: "paraphrase",
  sourceText: "Plants use sunlight to make food.",
  claimText: "Plants use sunlight to produce food.",
  annotations: [
    {
      annotationId: "ann-001",
      reviewerId: "reviewer-a",
      verdict: "entailed",
      rationale: "The claim restates the source meaning.",
      reviewedAt: "2026-12-14T10:00:00Z",
    },
    {
      annotationId: "ann-002",
      reviewerId: "reviewer-b",
      verdict: "entailed",
      rationale: "The two sentences express the same fact.",
      reviewedAt: "2026-12-14T10:05:00Z",
    },
  ],
};

const baseDataset = {
  datasetId: "claim-eval-demo",
  version: "v1.0.0",
  status: "draft",
  rightsBasis: "synthetic",
  privacyReview: { status: "not_reviewed" },
  createdAt: "2026-12-14T09:00:00Z",
  cases: [baseCase],
};

test.describe("benchmark dataset governance", () => {
  test("accepts a structurally valid draft with independent annotations", () => {
    const result = validateBenchmarkDataset(baseDataset);
    expect(result.success).toBe(true);
    expect(result.errors).toEqual([]);
  });

  test("rejects duplicate case IDs", () => {
    const result = validateBenchmarkDataset({
      ...baseDataset,
      cases: [baseCase, { ...baseCase, sourceGroupId: "source-002" }],
    });
    expect(result.success).toBe(false);
    expect(result.errors.join(" ")).toContain("duplicate caseId");
  });

  test("rejects repeated reviewer identities on one case", () => {
    const result = validateBenchmarkDataset({
      ...baseDataset,
      cases: [{
        ...baseCase,
        annotations: baseCase.annotations.map((item) => ({
          ...item,
          reviewerId: "same-reviewer",
        })),
      }],
    });
    expect(result.success).toBe(false);
    expect(result.errors.join(" ")).toContain("annotate independently");
  });

  test("requires adjudication when independent reviewers disagree", () => {
    const result = validateBenchmarkDataset({
      ...baseDataset,
      cases: [{
        ...baseCase,
        annotations: [
          baseCase.annotations[0],
          { ...baseCase.annotations[1], verdict: "contradicted" },
        ],
      }],
    });
    expect(result.success).toBe(false);
    expect(result.errors.join(" ")).toContain("disagreement requires adjudication");
  });

  test("requires an independent adjudicator and references existing annotations", () => {
    const result = validateBenchmarkDataset({
      ...baseDataset,
      cases: [{
        ...baseCase,
        annotations: [
          baseCase.annotations[0],
          { ...baseCase.annotations[1], verdict: "contradicted" },
        ],
        adjudication: {
          adjudicatorId: "reviewer-a",
          verdict: "entailed",
          rationale: "Adjudication resolves the label conflict.",
          annotationIds: ["ann-001", "missing-id"],
          adjudicatedAt: "2026-12-14T11:00:00Z",
        },
      }],
    });
    expect(result.success).toBe(false);
    expect(result.errors.join(" ")).toContain("adjudicator must be independent");
    expect(result.errors.join(" ")).toContain("existing annotations");
  });

  test("prevents related source material from leaking across splits", () => {
    const result = validateBenchmarkDataset({
      ...baseDataset,
      cases: [
        baseCase,
        { ...baseCase, caseId: "case-002", split: "test" },
      ],
    });
    expect(result.success).toBe(false);
    expect(result.errors.join(" ")).toContain("must stay in one split");
  });

  test("requires reviewed privacy and adjudicated test cases before freezing", () => {
    const result = validateBenchmarkDataset({
      ...baseDataset,
      status: "frozen",
      frozenAt: "2026-12-14T12:00:00Z",
      cases: [{ ...baseCase, split: "test" }],
    });
    expect(result.success).toBe(false);
    expect(result.errors.join(" ")).toContain("completed privacy review");
    expect(result.errors.join(" ")).toContain("frozen test");
  });

  test("accepts a frozen test set only after governance requirements are met", () => {
    const result = validateBenchmarkDataset({
      ...baseDataset,
      status: "frozen",
      frozenAt: "2026-12-14T12:00:00Z",
      privacyReview: {
        status: "passed",
        reviewerId: "privacy-reviewer",
        reviewedAt: "2026-12-14T11:30:00Z",
      },
      cases: [{
        ...baseCase,
        split: "test",
        adjudication: {
          adjudicatorId: "independent-adjudicator",
          verdict: "entailed",
          rationale: "Both independent reviewers agree with the source.",
          annotationIds: ["ann-001", "ann-002"],
          adjudicatedAt: "2026-12-14T11:00:00Z",
        },
      }],
    });
    expect(result.success).toBe(true);
  });

  test("rejects malformed schemas and non-semver dataset versions", () => {
    const result = validateBenchmarkDataset({
      ...baseDataset,
      version: "latest",
      unexpectedField: true,
    });
    expect(result.success).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});

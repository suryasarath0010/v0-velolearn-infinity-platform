import { expect, test } from "@playwright/test";
import {
  addBenchmarkAnnotation,
  adjudicateBenchmarkCase,
  exportBenchmarkDatasetJson,
  freezeBenchmarkDataset,
  importBenchmarkDatasetJson,
  validateBenchmarkDataset,
} from "../lib/ai/benchmark-dataset";

const annotationA = {
  annotationId: "ann-001",
  reviewerId: "reviewer-a",
  verdict: "entailed",
  rationale: "The claim restates the source meaning.",
  reviewedAt: "2026-12-14T10:00:00Z",
};
const annotationB = {
  annotationId: "ann-002",
  reviewerId: "reviewer-b",
  verdict: "contradicted",
  rationale: "The claim reverses the source meaning.",
  reviewedAt: "2026-12-14T10:05:00Z",
};
const baseCase = {
  caseId: "case-001",
  sourceGroupId: "source-001",
  split: "test",
  language: "en",
  category: "paraphrase",
  sourceText: "Plants use sunlight to make food.",
  claimText: "Plants do not use sunlight to make food.",
  annotations: [annotationA, annotationB],
};
const adjudication = {
  adjudicatorId: "independent-reviewer",
  verdict: "contradicted",
  rationale: "The claim negates the source statement.",
  annotationIds: ["ann-001", "ann-002"],
  adjudicatedAt: "2026-12-14T11:00:00Z",
};
const baseDataset = {
  datasetId: "claim-eval-demo",
  version: "v1.0.0",
  status: "in_review",
  rightsBasis: "synthetic",
  privacyReview: { status: "not_reviewed" },
  createdAt: "2026-12-14T09:00:00Z",
  cases: [{ ...baseCase, annotations: [] }],
};

test.describe("benchmark dataset governance and workflow", () => {
  test("accepts a structurally valid draft with independent annotations", () => {
    const result = validateBenchmarkDataset({ ...baseDataset, status: "draft" });
    expect(result.success).toBe(true);
    expect(result.errors).toEqual([]);
  });

  test("rejects duplicate case IDs", () => {
    const result = validateBenchmarkDataset({
      ...baseDataset,
      cases: [baseDataset.cases[0], { ...baseDataset.cases[0], sourceGroupId: "source-002" }],
    });
    expect(result.success).toBe(false);
    expect(result.errors.join(" ")).toContain("duplicate caseId");
  });

  test("rejects repeated reviewer identities on one case", () => {
    const result = validateBenchmarkDataset({
      ...baseDataset,
      cases: [{ ...baseCase, annotations: [annotationA, { ...annotationB, reviewerId: "reviewer-a" }] }],
    });
    expect(result.success).toBe(false);
    expect(result.errors.join(" ")).toContain("annotate independently");
  });

  test("requires adjudication when independent reviewers disagree", () => {
    const result = validateBenchmarkDataset({ ...baseDataset, status: "draft", cases: [baseCase] });
    expect(result.success).toBe(false);
    expect(result.errors.join(" ")).toContain("disagreement requires adjudication");
  });

  test("requires an independent adjudicator and references existing annotations", () => {
    const result = validateBenchmarkDataset({
      ...baseDataset,
      cases: [{
        ...baseCase,
        adjudication: { ...adjudication, adjudicatorId: "reviewer-a", annotationIds: ["ann-001", "missing-id"] },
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
        { ...baseCase, annotations: [], adjudication: undefined, split: "development" },
        { ...baseCase, caseId: "case-002", sourceGroupId: "source-001", annotations: [], adjudication: undefined, split: "test" },
      ],
    });
    expect(result.success).toBe(false);
    expect(result.errors.join(" ")).toContain("must stay in one split");
  });

  test("requires reviewed privacy and adjudicated test cases before freezing", () => {
    const result = freezeBenchmarkDataset(
      { ...baseDataset, cases: [{ ...baseCase, annotations: [annotationA, annotationB] }] },
      { status: "passed", reviewerId: "privacy-reviewer", reviewedAt: "2026-12-14T11:30:00Z" },
      "2026-12-14T12:00:00Z",
    );
    expect(result.success).toBe(false);
    expect(result.errors.join(" ")).toContain("every test case must be adjudicated");
  });

  test("accepts a frozen test set only after adjudication and privacy review", () => {
    const reviewed = adjudicateBenchmarkCase(
      { ...baseDataset, cases: [{ ...baseCase, annotations: [annotationA, annotationB] }] },
      "case-001",
      adjudication,
    );
    expect(reviewed.success).toBe(true);
    const frozen = freezeBenchmarkDataset(
      reviewed.dataset,
      { status: "passed", reviewerId: "privacy-reviewer", reviewedAt: "2026-12-14T11:30:00Z" },
      "2026-12-14T12:00:00Z",
    );
    expect(frozen.success).toBe(true);
    expect(frozen.dataset?.status).toBe("frozen");
  });

  test("adds an independent annotation and moves draft into review", () => {
    const result = addBenchmarkAnnotation(
      { ...baseDataset, status: "draft" },
      "case-001",
      annotationA,
    );
    expect(result.success).toBe(true);
    expect(result.dataset?.status).toBe("in_review");
    expect(result.dataset?.cases[0].annotations).toHaveLength(1);
  });

  test("blocks duplicate reviewers, frozen edits, and annotations after adjudication", () => {
    const first = addBenchmarkAnnotation(baseDataset, "case-001", annotationA);
    expect(first.success).toBe(true);
    const duplicate = addBenchmarkAnnotation(first.dataset, "case-001", { ...annotationB, reviewerId: "reviewer-a" });
    expect(duplicate.success).toBe(false);
    expect(duplicate.errors.join(" ")).toContain("only once");

    const frozen = {
      ...baseDataset,
      status: "frozen",
      frozenAt: "2026-12-14T12:00:00Z",
      privacyReview: { status: "passed", reviewerId: "privacy-reviewer", reviewedAt: "2026-12-14T11:30:00Z" },
      cases: [{ ...baseCase, adjudication }],
    };
    expect(addBenchmarkAnnotation(frozen, "case-001", annotationA).errors.join(" ")).toContain("immutable");
    expect(addBenchmarkAnnotation({ ...baseDataset, cases: [{ ...baseCase, adjudication }] }, "case-001", annotationA).errors.join(" ")).toContain("adjudicated");
  });

  test("requires two annotations and an independent adjudicator", () => {
    const oneAnnotation = { ...baseDataset, cases: [{ ...baseCase, annotations: [annotationA] }] };
    expect(adjudicateBenchmarkCase(oneAnnotation, "case-001", adjudication).errors.join(" ")).toContain("at least two");

    const sameReviewer = { ...adjudication, adjudicatorId: "reviewer-a" };
    expect(adjudicateBenchmarkCase({ ...baseDataset, cases: [{ ...baseCase, annotations: [annotationA, annotationB] }] }, "case-001", sameReviewer).errors.join(" ")).toContain("independent");
  });

  test("imports valid JSON and rejects malformed, oversized, and unknown-field input", () => {
    const valid = { ...baseDataset, cases: [{ ...baseDataset.cases[0], annotations: [] }] };
    expect(importBenchmarkDatasetJson(JSON.stringify(valid)).success).toBe(true);
    expect(importBenchmarkDatasetJson("{").errors[0]).toContain("malformed");
    expect(importBenchmarkDatasetJson("x".repeat(10_000_001)).success).toBe(false);
    expect(importBenchmarkDatasetJson(JSON.stringify({ ...valid, extra: true })).success).toBe(false);
  });

  test("exports only validated datasets and round-trips without changing the dataset", () => {
    const valid = { ...baseDataset, cases: [{ ...baseDataset.cases[0], annotations: [] }] };
    const exported = exportBenchmarkDatasetJson(valid);
    expect(exported.success).toBe(true);
    expect(exported.json).toBeTruthy();
    expect(importBenchmarkDatasetJson(exported.json!).dataset).toEqual(valid);
  });
});

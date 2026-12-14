import { z } from "zod";

export const BENCHMARK_SPLITS = ["development", "validation", "test"] as const;
export const BENCHMARK_VERDICTS = [
  "entailed",
  "contradicted",
  "insufficient_evidence",
] as const;
export const MAX_BENCHMARK_DATASET_JSON_CHARS = 10_000_000;

const isoDateTime = z.string().datetime({ offset: true });
const opaqueReviewerId = z.string().regex(/^[a-zA-Z0-9_-]{3,80}$/);

export const benchmarkAnnotationSchema = z.object({
  annotationId: z.string().min(3).max(100),
  reviewerId: opaqueReviewerId,
  verdict: z.enum(BENCHMARK_VERDICTS),
  rationale: z.string().trim().min(10).max(2_000),
  reviewedAt: isoDateTime,
}).strict();

export const benchmarkAdjudicationSchema = z.object({
  adjudicatorId: opaqueReviewerId,
  verdict: z.enum(BENCHMARK_VERDICTS),
  rationale: z.string().trim().min(10).max(2_000),
  annotationIds: z.array(z.string().min(3).max(100)).min(2).max(10),
  adjudicatedAt: isoDateTime,
}).strict();

export const benchmarkCaseSchema = z.object({
  caseId: z.string().min(3).max(120),
  sourceGroupId: z.string().min(3).max(120),
  split: z.enum(BENCHMARK_SPLITS),
  language: z.string().regex(/^[a-z]{2,3}(-[A-Z]{2})?$/),
  category: z.string().regex(/^[a-z][a-z0-9_-]{1,63}$/),
  sourceText: z.string().trim().min(1).max(20_000),
  claimText: z.string().trim().min(8).max(2_000),
  annotations: z.array(benchmarkAnnotationSchema).max(10),
  adjudication: benchmarkAdjudicationSchema.optional(),
}).strict();

export const benchmarkDatasetSchema = z.object({
  datasetId: z.string().regex(/^[a-z][a-z0-9-]{2,79}$/),
  version: z.string().regex(/^v[1-9][0-9]*\.[0-9]+\.[0-9]+$/),
  status: z.enum(["draft", "in_review", "frozen"]),
  rightsBasis: z.enum([
    "synthetic",
    "public_domain",
    "open_license",
    "written_permission",
  ]),
  privacyReview: z.object({
    status: z.enum(["not_reviewed", "passed"]),
    reviewerId: opaqueReviewerId.optional(),
    reviewedAt: isoDateTime.optional(),
  }).strict(),
  createdAt: isoDateTime,
  frozenAt: isoDateTime.optional(),
  cases: z.array(benchmarkCaseSchema).min(1).max(10_000),
}).strict();

const privacyReviewInputSchema = z.object({
  status: z.literal("passed"),
  reviewerId: opaqueReviewerId,
  reviewedAt: isoDateTime,
}).strict();

export type BenchmarkDataset = z.infer<typeof benchmarkDatasetSchema>;
export type BenchmarkCase = z.infer<typeof benchmarkCaseSchema>;
export type BenchmarkAnnotation = z.infer<typeof benchmarkAnnotationSchema>;
export type BenchmarkAdjudication = z.infer<typeof benchmarkAdjudicationSchema>;

export interface DatasetValidationResult {
  success: boolean;
  dataset?: BenchmarkDataset;
  errors: string[];
}

export interface DatasetJsonResult {
  success: boolean;
  json?: string;
  dataset?: BenchmarkDataset;
  errors: string[];
}

/**
 * Validates dataset structure and governance invariants. This does not inspect
 * source rights, detect personal data, or prove that reviewer labels are true.
 */
export function validateBenchmarkDataset(input: unknown): DatasetValidationResult {
  const parsed = benchmarkDatasetSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.issues.map((issue) =>
        `${issue.path.join(".") || "dataset"}: ${issue.message}`,
      ),
    };
  }

  const dataset = parsed.data;
  const errors: string[] = [];
  const caseIds = new Set<string>();
  const sourceSplits = new Map<string, Set<string>>();

  for (const [index, item] of dataset.cases.entries()) {
    const prefix = `cases[${index}]`;
    if (caseIds.has(item.caseId)) errors.push(`${prefix}: duplicate caseId`);
    caseIds.add(item.caseId);

    const splits = sourceSplits.get(item.sourceGroupId) ?? new Set<string>();
    splits.add(item.split);
    sourceSplits.set(item.sourceGroupId, splits);

    const reviewerIds = item.annotations.map((annotation) => annotation.reviewerId);
    if (new Set(reviewerIds).size !== reviewerIds.length) {
      errors.push(`${prefix}: reviewers must annotate independently`);
    }

    const annotationIds = new Set(item.annotations.map((annotation) => annotation.annotationId));
    if (annotationIds.size !== item.annotations.length) {
      errors.push(`${prefix}: annotation IDs must be unique`);
    }

    const labels = new Set(item.annotations.map((annotation) => annotation.verdict));
    if (labels.size > 1 && !item.adjudication && dataset.status !== "in_review") {
      errors.push(`${prefix}: reviewer disagreement requires adjudication`);
    }

    if (item.adjudication) {
      if (item.annotations.length < 2) {
        errors.push(`${prefix}: adjudication requires at least two independent annotations`);
      }
      if (reviewerIds.includes(item.adjudication.adjudicatorId)) {
        errors.push(`${prefix}: adjudicator must be independent from annotators`);
      }
      const referenced = new Set(item.adjudication.annotationIds);
      if (referenced.size !== item.adjudication.annotationIds.length ||
          item.adjudication.annotationIds.some((id) => !annotationIds.has(id))) {
        errors.push(`${prefix}: adjudication must reference distinct existing annotations`);
      }
    }

    if (dataset.status === "frozen" &&
        (item.split === "test" || labels.size > 1) &&
        !item.adjudication) {
      errors.push(`${prefix}: frozen test or disputed cases require adjudication`);
    }
  }

  for (const [sourceGroupId, splits] of sourceSplits) {
    if (splits.size > 1) {
      errors.push(`sourceGroupId ${sourceGroupId}: related source material must stay in one split`);
    }
  }

  if (dataset.status === "frozen") {
    if (!dataset.frozenAt) errors.push("frozen datasets require frozenAt");
    if (dataset.privacyReview.status !== "passed" ||
        !dataset.privacyReview.reviewerId ||
        !dataset.privacyReview.reviewedAt) {
      errors.push("frozen datasets require a completed privacy review");
    }
    if (dataset.rightsBasis === "written_permission" &&
        dataset.privacyReview.status !== "passed") {
      errors.push("permission-based datasets require review before freezing");
    }
  } else if (dataset.frozenAt) {
    errors.push("only frozen datasets may set frozenAt");
  }

  return errors.length > 0
    ? { success: false, errors }
    : { success: true, dataset, errors: [] };
}

function failed(errors: string[]): DatasetValidationResult {
  return { success: false, errors };
}

/** Adds one independent annotation and moves a draft into review. */
export function addBenchmarkAnnotation(
  datasetInput: unknown,
  caseId: string,
  annotationInput: unknown,
): DatasetValidationResult {
  const current = validateBenchmarkDataset(datasetInput);
  if (!current.success || !current.dataset) return current;
  if (current.dataset.status === "frozen") return failed(["frozen datasets are immutable"]);
  const caseIndex = current.dataset.cases.findIndex((item) => item.caseId === caseId);
  if (caseIndex < 0) return failed(["benchmark case was not found"]);

  const parsedAnnotation = benchmarkAnnotationSchema.safeParse(annotationInput);
  if (!parsedAnnotation.success) {
    return failed(parsedAnnotation.error.issues.map((issue) => `annotation: ${issue.message}`));
  }
  const target = current.dataset.cases[caseIndex];
  if (target.adjudication) return failed(["adjudicated cases cannot receive additional annotations"]);
  if (target.annotations.length >= 10) return failed(["annotation limit reached"]);
  if (target.annotations.some((item) => item.reviewerId === parsedAnnotation.data.reviewerId)) {
    return failed(["reviewers may annotate a case only once"]);
  }
  if (target.annotations.some((item) => item.annotationId === parsedAnnotation.data.annotationId)) {
    return failed(["annotation ID already exists on this case"]);
  }

  const cases = current.dataset.cases.map((item, index) =>
    index === caseIndex
      ? { ...item, annotations: [...item.annotations, parsedAnnotation.data] }
      : item,
  );
  return validateBenchmarkDataset({ ...current.dataset, status: "in_review", cases });
}

/** Records an independent adjudication after at least two reviewers have annotated. */
export function adjudicateBenchmarkCase(
  datasetInput: unknown,
  caseId: string,
  adjudicationInput: unknown,
): DatasetValidationResult {
  const current = validateBenchmarkDataset(datasetInput);
  if (!current.success || !current.dataset) return current;
  if (current.dataset.status !== "in_review") {
    return failed(["only datasets in review can be adjudicated"]);
  }
  const caseIndex = current.dataset.cases.findIndex((item) => item.caseId === caseId);
  if (caseIndex < 0) return failed(["benchmark case was not found"]);
  const target = current.dataset.cases[caseIndex];
  if (target.adjudication) return failed(["case has already been adjudicated"]);
  if (target.annotations.length < 2) {
    return failed(["at least two independent annotations are required"]);
  }

  const parsedAdjudication = benchmarkAdjudicationSchema.safeParse(adjudicationInput);
  if (!parsedAdjudication.success) {
    return failed(parsedAdjudication.error.issues.map((issue) => `adjudication: ${issue.message}`));
  }
  if (target.annotations.some((item) => item.reviewerId === parsedAdjudication.data.adjudicatorId)) {
    return failed(["adjudicator must be independent from annotators"]);
  }
  const annotationIds = new Set(target.annotations.map((item) => item.annotationId));
  if (parsedAdjudication.data.annotationIds.some((id) => !annotationIds.has(id))) {
    return failed(["adjudication must reference existing annotations"]);
  }

  const cases = current.dataset.cases.map((item, index) =>
    index === caseIndex ? { ...item, adjudication: parsedAdjudication.data } : item,
  );
  return validateBenchmarkDataset({ ...current.dataset, cases });
}

/** Freezes a reviewed dataset after a separate privacy-review record is supplied. */
export function freezeBenchmarkDataset(
  datasetInput: unknown,
  privacyReviewInput: unknown,
  frozenAt: string,
): DatasetValidationResult {
  const current = validateBenchmarkDataset(datasetInput);
  if (!current.success || !current.dataset) return current;
  if (current.dataset.status !== "in_review") {
    return failed(["only datasets in review can be frozen"]);
  }
  const privacyReview = privacyReviewInputSchema.safeParse(privacyReviewInput);
  if (!privacyReview.success) {
    return failed(privacyReview.error.issues.map((issue) => `privacyReview: ${issue.message}`));
  }
  if (!isoDateTime.safeParse(frozenAt).success) return failed(["frozenAt must be an ISO timestamp"]);
  const unreviewedTestCases = current.dataset.cases
    .filter((item) => item.split === "test" && !item.adjudication);
  if (unreviewedTestCases.length > 0) {
    return failed(["every test case must be adjudicated before freezing"]);
  }

  return validateBenchmarkDataset({
    ...current.dataset,
    status: "frozen",
    frozenAt,
    privacyReview: privacyReview.data,
  });
}

/** Parses an imported JSON file without accepting unknown schema fields. */
export function importBenchmarkDatasetJson(input: string): DatasetJsonResult {
  if (typeof input !== "string" || input.length > MAX_BENCHMARK_DATASET_JSON_CHARS) {
    return { success: false, errors: ["dataset JSON is missing or exceeds the size limit"] };
  }
  let decoded: unknown;
  try {
    decoded = JSON.parse(input) as unknown;
  } catch {
    return { success: false, errors: ["dataset JSON is malformed"] };
  }
  const result = validateBenchmarkDataset(decoded);
  return result.success && result.dataset
    ? { success: true, dataset: result.dataset, errors: [] }
    : { success: false, errors: result.errors };
}

/** Exports only a fully validated dataset; output is deterministic for the same object. */
export function exportBenchmarkDatasetJson(input: unknown): DatasetJsonResult {
  const result = validateBenchmarkDataset(input);
  if (!result.success || !result.dataset) return { success: false, errors: result.errors };
  const json = JSON.stringify(result.dataset, null, 2);
  if (json.length > MAX_BENCHMARK_DATASET_JSON_CHARS) {
    return { success: false, errors: ["validated dataset exceeds the export size limit"] };
  }
  return { success: true, json, dataset: result.dataset, errors: [] };
}

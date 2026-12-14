export type GoldRelation = "entailed" | "contradicted" | "insufficient_evidence";
export type ClaimBenchmarkCategory =
  | "paraphrase"
  | "negation"
  | "numeric"
  | "temporal"
  | "causal"
  | "scope"
  | "unsupported"
  | "conflicting_evidence";

export interface ClaimBenchmarkCase {
  id: string;
  category: ClaimBenchmarkCategory;
  claim: string;
  source: string;
  expected: GoldRelation;
  annotationNote: string;
}

export const CLAIM_VERIFICATION_BENCHMARK_VERSION = "synthetic-smoke-v2";
export const CLAIM_VERIFICATION_BENCHMARK_LIMITATION =
  "All examples are synthetic engineering fixtures, not expert-labelled curriculum data. They test evaluator wiring and selected reasoning phenomena only; they do not establish model accuracy, safety, fairness, or readiness for learners.";

/**
 * Curated synthetic fixtures with short annotation notes. These labels are
 * intentionally simple and should not be mistaken for an expert gold dataset.
 */
export const CLAIM_VERIFICATION_BENCHMARK: ClaimBenchmarkCase[] = [
  {
    id: "para-001",
    category: "paraphrase",
    claim: "Green plants use sunlight to make food.",
    source: "Green plants make food using sunlight.",
    expected: "entailed",
    annotationNote: "Direct paraphrase with unchanged meaning.",
  },
  {
    id: "para-002",
    category: "paraphrase",
    claim: "Chlorophyll is the green pigment in plants.",
    source: "The green pigment found in plants is called chlorophyll.",
    expected: "entailed",
    annotationNote: "Equivalent wording.",
  },
  {
    id: "para-003",
    category: "paraphrase",
    claim: "Water moves from roots toward the leaves.",
    source: "Roots absorb water, which is transported upward to the leaves.",
    expected: "entailed",
    annotationNote: "Equivalent direction and process.",
  },
  {
    id: "neg-001",
    category: "negation",
    claim: "Green plants do not use sunlight to make food.",
    source: "Green plants make food using sunlight.",
    expected: "contradicted",
    annotationNote: "Explicit polarity reversal.",
  },
  {
    id: "neg-002",
    category: "negation",
    claim: "The metal did not expand when heated.",
    source: "The metal expanded when heated.",
    expected: "contradicted",
    annotationNote: "Explicit negation conflicts with source.",
  },
  {
    id: "num-001",
    category: "numeric",
    claim: "The experiment used 12 samples.",
    source: "The experiment used 21 samples.",
    expected: "contradicted",
    annotationNote: "Conflicting exact quantities.",
  },
  {
    id: "num-002",
    category: "numeric",
    claim: "The solution was heated to 80 degrees Celsius.",
    source: "The solution was heated to 80 degrees Celsius.",
    expected: "entailed",
    annotationNote: "Exact numeric and unit match.",
  },
  {
    id: "num-003",
    category: "numeric",
    claim: "The solution was heated to 80 degrees Celsius.",
    source: "The solution was heated to 80 degrees Fahrenheit.",
    expected: "contradicted",
    annotationNote: "Same number but conflicting unit.",
  },
  {
    id: "time-001",
    category: "temporal",
    claim: "The treaty was signed in 1919.",
    source: "The treaty was signed in 1919.",
    expected: "entailed",
    annotationNote: "Exact date match.",
  },
  {
    id: "time-002",
    category: "temporal",
    claim: "The treaty was signed in 1920.",
    source: "The treaty was signed in 1919.",
    expected: "contradicted",
    annotationNote: "Conflicting year.",
  },
  {
    id: "cause-001",
    category: "causal",
    claim: "Heating caused the liquid to evaporate.",
    source: "Heating the liquid caused it to evaporate.",
    expected: "entailed",
    annotationNote: "Directly stated causal relation in a controlled simple example.",
  },
  {
    id: "cause-002",
    category: "causal",
    claim: "Evaporation caused the liquid to become colder.",
    source: "The liquid evaporated after it was heated.",
    expected: "insufficient_evidence",
    annotationNote: "Source gives sequence, not the claimed causal relation.",
  },
  {
    id: "scope-001",
    category: "scope",
    claim: "All mammals lay eggs.",
    source: "Most mammals give birth to live young; platypuses and echidnas are exceptions that lay eggs.",
    expected: "contradicted",
    annotationNote: "Universal claim conflicts with explicit some-only counterexample.",
  },
  {
    id: "scope-002",
    category: "scope",
    claim: "Some mammals lay eggs.",
    source: "Some mammals, such as the platypus, lay eggs.",
    expected: "entailed",
    annotationNote: "Claim preserves the source's existential scope.",
  },
  {
    id: "scope-003",
    category: "scope",
    claim: "Only mammals lay eggs.",
    source: "Some mammals, such as the platypus, lay eggs.",
    expected: "insufficient_evidence",
    annotationNote: "Source does not make an exclusive claim about all egg-laying animals.",
  },
  {
    id: "unsup-001",
    category: "unsupported",
    claim: "The process was discovered in 1779.",
    source: "Green plants make food using sunlight.",
    expected: "insufficient_evidence",
    annotationNote: "No discovery date is supplied.",
  },
  {
    id: "unsup-002",
    category: "unsupported",
    claim: "Chlorophyll absorbs blue and red light.",
    source: "Chlorophyll is the green pigment found in plants.",
    expected: "insufficient_evidence",
    annotationNote: "Related topic, but absorption wavelengths are not stated.",
  },
  {
    id: "unsup-003",
    category: "unsupported",
    claim: "The scientist worked at a university in Paris.",
    source: "The scientist published a paper about plant growth.",
    expected: "insufficient_evidence",
    annotationNote: "Affiliation and location are absent.",
  },
  {
    id: "conflict-001",
    category: "conflicting_evidence",
    claim: "The sample temperature was 20 degrees Celsius.",
    source: "One paragraph reports 20 degrees Celsius; another reports 25 degrees Celsius for the same sample and measurement.",
    expected: "insufficient_evidence",
    annotationNote: "Source itself contains unresolved contradictory measurements.",
  },
  {
    id: "conflict-002",
    category: "conflicting_evidence",
    claim: "The report consistently states that the sample weighed 5 grams.",
    source: "The first section states 5 grams; the results section states 7 grams.",
    expected: "contradicted",
    annotationNote: "The claim of consistency is contradicted by the source's two different values.",
  },
];

export const CLAIM_VERIFICATION_SMOKE_SET = CLAIM_VERIFICATION_BENCHMARK;

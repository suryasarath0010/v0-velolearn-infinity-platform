export type GoldRelation = "entailed" | "contradicted" | "insufficient_evidence";

export interface ClaimBenchmarkCase {
  id: string;
  claim: string;
  source: string;
  expected: GoldRelation;
}

/**
 * Small synthetic smoke set for evaluator wiring only. It is not representative
 * of school curricula, multilingual documents, or real-world model performance.
 */
export const CLAIM_VERIFICATION_SMOKE_SET: ClaimBenchmarkCase[] = [
  {
    id: "direct-entailment-01",
    claim: "Green plants use sunlight to make food.",
    source: "Green plants make food using sunlight.",
    expected: "entailed",
  },
  {
    id: "direct-contradiction-01",
    claim: "Green plants do not use sunlight to make food.",
    source: "Green plants make food using sunlight.",
    expected: "contradicted",
  },
  {
    id: "missing-evidence-01",
    claim: "The process was discovered in 1779.",
    source: "Green plants make food using sunlight.",
    expected: "insufficient_evidence",
  },
  {
    id: "numeric-conflict-01",
    claim: "The experiment used 12 samples.",
    source: "The experiment used 21 samples.",
    expected: "contradicted",
  },
  {
    id: "related-but-unsupported-01",
    claim: "Chlorophyll absorbs blue and red light.",
    source: "Chlorophyll is the green pigment found in plants.",
    expected: "insufficient_evidence",
  },
];

import type { ClaimVerificationVerdict } from "@/lib/ai/claim-verification";
import type { ClaimBenchmarkCase, GoldRelation } from "@/lib/ai/claim-verification-benchmark";

export interface ClaimVerificationMetrics {
  total: number;
  evaluated: number;
  abstained: number;
  accuracy: number | null;
  coverage: number;
  perClass: Record<GoldRelation, { precision: number | null; recall: number | null; f1: number | null }>;
}

/**
 * Computes transparent multiclass metrics. Abstentions reduce coverage and
 * are not silently counted as correct predictions.
 */
export function scoreClaimVerifier(
  cases: ClaimBenchmarkCase[],
  predictions: Array<ClaimVerificationVerdict | "abstain">,
): ClaimVerificationMetrics {
  if (cases.length !== predictions.length) {
    throw new Error("Every benchmark case must have exactly one prediction.");
  }

  const classes: GoldRelation[] = ["entailed", "contradicted", "insufficient_evidence"];
  const evaluated = predictions.filter((prediction) => prediction !== "abstain").length;
  const correct = cases.reduce(
    (count, item, index) => count + (predictions[index] === item.expected ? 1 : 0),
    0,
  );

  const perClass = Object.fromEntries(classes.map((label) => {
    const truePositive = cases.filter((item, index) => item.expected === label && predictions[index] === label).length;
    const falsePositive = cases.filter((item, index) => item.expected !== label && predictions[index] === label).length;
    const falseNegative = cases.filter((item, index) => item.expected === label && predictions[index] !== label).length;
    const precision = truePositive + falsePositive === 0 ? null : truePositive / (truePositive + falsePositive);
    const recall = truePositive + falseNegative === 0 ? null : truePositive / (truePositive + falseNegative);
    const f1 = precision === null || recall === null || precision + recall === 0
      ? null
      : 2 * precision * recall / (precision + recall);
    return [label, { precision, recall, f1 }];
  })) as ClaimVerificationMetrics["perClass"];

  return {
    total: cases.length,
    evaluated,
    abstained: cases.length - evaluated,
    accuracy: evaluated === 0 ? null : correct / evaluated,
    coverage: cases.length === 0 ? 0 : evaluated / cases.length,
    perClass,
  };
}

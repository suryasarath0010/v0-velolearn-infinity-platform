import type { ClaimVerificationVerdict } from "@/lib/ai/claim-verification";
import type { ClaimBenchmarkCase, GoldRelation } from "@/lib/ai/claim-verification-benchmark";

export type ClaimPrediction = ClaimVerificationVerdict | "abstain";
export type ConfusionLabel = GoldRelation | "abstain";

export interface ClassMetrics {
  support: number;
  predicted: number;
  precision: number | null;
  recall: number | null;
  f1: number | null;
  abstained: number;
}

export interface ClaimVerificationMetrics {
  total: number;
  evaluated: number;
  abstained: number;
  accuracy: number | null;
  coverage: number;
  macroF1: number | null;
  perClass: Record<GoldRelation, ClassMetrics>;
  confusionMatrix: Record<GoldRelation, Record<ConfusionLabel, number>>;
}

/**
 * Computes multiclass metrics and an explicit abstention-aware confusion
 * matrix. Abstentions reduce coverage and count as false negatives for their
 * gold class; they are never silently counted as correct predictions.
 */
export function scoreClaimVerifier(
  cases: ClaimBenchmarkCase[],
  predictions: ClaimPrediction[],
): ClaimVerificationMetrics {
  if (cases.length !== predictions.length) {
    throw new Error("Every benchmark case must have exactly one prediction.");
  }

  const ids = new Set<string>();
  for (const item of cases) {
    if (!item.id.trim() || ids.has(item.id)) {
      throw new Error("Benchmark case IDs must be non-empty and unique.");
    }
    ids.add(item.id);
  }

  const classes: GoldRelation[] = ["entailed", "contradicted", "insufficient_evidence"];
  const predictionLabels: ConfusionLabel[] = [...classes, "abstain"];
  for (const prediction of predictions) {
    if (!predictionLabels.includes(prediction)) {
      throw new Error("Benchmark prediction contains an unknown verdict.");
    }
  }

  const confusionMatrix = Object.fromEntries(
    classes.map((gold) => [
      gold,
      Object.fromEntries(predictionLabels.map((predicted) => [predicted, 0])),
    ]),
  ) as ClaimVerificationMetrics["confusionMatrix"];

  cases.forEach((item, index) => {
    confusionMatrix[item.expected][predictions[index]] += 1;
  });

  const evaluated = predictions.filter((prediction) => prediction !== "abstain").length;
  const abstained = predictions.length - evaluated;
  const correct = cases.reduce(
    (count, item, index) => count + (predictions[index] === item.expected ? 1 : 0),
    0,
  );

  const perClass = Object.fromEntries(classes.map((label) => {
    const truePositive = confusionMatrix[label][label];
    const support = Object.values(confusionMatrix[label]).reduce((sum, count) => sum + count, 0);
    const predicted = classes.reduce((sum, gold) => sum + confusionMatrix[gold][label], 0);
    const falseNegative = support - truePositive;
    const falsePositive = predicted - truePositive;
    const precision = predicted === 0 ? null : truePositive / predicted;
    const recall = support === 0 ? null : truePositive / support;
    const f1 = support === 0
      ? null
      : precision === null || recall === null || precision + recall === 0
        ? 0
        : 2 * precision * recall / (precision + recall);
    return [label, {
      support,
      predicted,
      precision,
      recall,
      f1,
      abstained: confusionMatrix[label].abstain,
    }];
  })) as ClaimVerificationMetrics["perClass"];

  const classF1 = classes
    .map((label) => perClass[label].f1)
    .filter((value): value is number => value !== null);
  const macroF1 = classF1.length === 0
    ? null
    : classF1.reduce((sum, value) => sum + value, 0) / classF1.length;

  return {
    total: cases.length,
    evaluated,
    abstained,
    accuracy: evaluated === 0 ? null : correct / evaluated,
    coverage: cases.length === 0 ? 0 : evaluated / cases.length,
    macroF1,
    perClass,
    confusionMatrix,
  };
}

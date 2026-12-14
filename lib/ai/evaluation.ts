import type { StudyPackContract } from "@/lib/ai/contracts";

export interface StudyPackEvaluation {
  /** Deterministic contract check; true means the typed contract was supplied. */
  contractValid: true;
  /** Fraction of meaningful generated terms also present in the source. */
  sourceTermOverlap: number;
  generatedTermCount: number;
  matchedTermCount: number;
  /** Advisory only: never presented as a factuality or safety guarantee. */
  flags: string[];
  requiresReview: boolean;
}

const STOP_WORDS = new Set([
  "about", "after", "again", "also", "among", "because", "before", "being",
  "between", "could", "does", "during", "each", "from", "have", "into",
  "more", "most", "other", "over", "same", "some", "such", "than", "that",
  "their", "there", "these", "they", "this", "those", "through", "under",
  "very", "what", "when", "where", "which", "while", "with", "would",
  "your", "then", "them", "were", "will", "been", "both", "only", "using",
  "used", "make", "made", "many", "much", "into", "onto", "each", "unit",
]);

function meaningfulTerms(value: string): Set<string> {
  return new Set(
    value.toLocaleLowerCase("en")
      .match(/[a-z][a-z0-9-]{2,}/g)
      ?.filter((term) => !STOP_WORDS.has(term)) ?? [],
  );
}

/**
 * Lightweight, explainable evaluation signal for offline tests and future
 * review tooling. Lexical overlap cannot prove correctness or detect all
 * hallucinations; it must never be treated as a safety classifier.
 */
export function evaluateStudyPack(
  sourceText: string,
  pack: StudyPackContract,
): StudyPackEvaluation {
  const sourceTerms = meaningfulTerms(sourceText);
  const outputTerms = meaningfulTerms([
    pack.title ?? "",
    pack.summary,
    ...pack.notes,
    ...pack.questions,
  ].join(" "));

  const matchedTermCount = [...outputTerms].filter((term) => sourceTerms.has(term)).length;
  const generatedTermCount = outputTerms.size;
  const sourceTermOverlap = generatedTermCount === 0
    ? 0
    : matchedTermCount / generatedTermCount;
  const flags: string[] = [];

  if (sourceTerms.size < 5) flags.push("source_too_short_for_grounding_check");
  if (generatedTermCount < 5) flags.push("output_too_short_for_quality_check");
  if (sourceTermOverlap < 0.2) flags.push("low_lexical_source_overlap");
  if (pack.questions.length === 0) flags.push("no_practice_questions");

  return {
    contractValid: true,
    sourceTermOverlap: Number(sourceTermOverlap.toFixed(3)),
    generatedTermCount,
    matchedTermCount,
    flags,
    requiresReview: flags.length > 0,
  };
}

import type { StudyPackContract } from "@/lib/ai/contracts";
import type { PdfPageSpan } from "@/lib/neural-engine/pdf-source";

export type ClaimTargetType = "summary" | "note";
export type ClaimEvidenceStatus = "evidence_attached" | "unlinked";

export interface ClaimGroundingReference {
  sourceId: string;
  start: number;
  end: number;
  quote: string;
  pageNumbers: number[];
}

export interface ClaimGroundingLink {
  targetType: ClaimTargetType;
  targetIndex: number;
  claimText: string;
  status: ClaimEvidenceStatus;
  claimPresentInOutput: boolean;
  lexicalOverlap: number;
  reviewFlags: string[];
  references: ClaimGroundingReference[];
}

export interface ClaimGroundingResult {
  method: "exact_claim_and_quote_link_with_lexical_screen";
  claimCount: number;
  linkedClaimCount: number;
  reviewClaimCount: number;
  links: ClaimGroundingLink[];
  limitation: string;
}

const STOP_WORDS = new Set([
  "about", "after", "again", "also", "and", "are", "because", "been", "being",
  "between", "but", "can", "could", "did", "does", "during", "for", "from",
  "has", "have", "into", "its", "may", "more", "most", "not", "of", "onto",
  "our", "over", "same", "should", "some", "such", "than", "that", "the",
  "their", "them", "then", "there", "these", "they", "this", "those", "through",
  "under", "use", "used", "using", "was", "were", "what", "when", "where",
  "which", "while", "with", "would", "you", "your",
]);

function meaningfulTerms(value: string): Set<string> {
  return new Set(
    value.toLocaleLowerCase("en").match(/[a-z][a-z0-9-]{2,}/g)
      ?.filter((term) => !STOP_WORDS.has(term)) ?? [],
  );
}

function targetText(pack: StudyPackContract, type: ClaimTargetType, index: number): string | undefined {
  if (type === "summary") return index === 0 ? pack.summary : undefined;
  return pack.notes[index];
}

function findReferences(
  sourceText: string,
  quote: string,
  pageSpans: PdfPageSpan[],
): ClaimGroundingReference[] {
  const references: ClaimGroundingReference[] = [];
  let cursor = 0;
  while (cursor <= sourceText.length - quote.length && references.length < 10) {
    const start = sourceText.indexOf(quote, cursor);
    if (start < 0) break;
    const end = start + quote.length;
    references.push({
      sourceId: `source-${start}-${end}`,
      start,
      end,
      quote,
      pageNumbers: pageSpans
        .filter((page) => page.start < page.end && start < page.end && end > page.start)
        .map((page) => page.pageNumber),
    });
    cursor = end;
  }
  return references;
}

/**
 * Trace each provider-declared atomic claim to a substring of its generated
 * summary/note and an exact quotation in the extracted source. Lexical overlap
 * is a weak review signal only; it is not semantic entailment or fact-checking.
 */
export function evaluateClaimGrounding(
  sourceText: string,
  pack: StudyPackContract,
  pageSpans: PdfPageSpan[] = [],
): ClaimGroundingResult {
  const links: ClaimGroundingLink[] = [];

  for (const item of pack.claimEvidence ?? []) {
    const output = targetText(pack, item.targetType, item.targetIndex);
    const claimPresentInOutput = Boolean(output?.includes(item.claimText));
    const references = findReferences(sourceText, item.quote, pageSpans);
    const claimTerms = meaningfulTerms(item.claimText);
    const quoteTerms = meaningfulTerms(item.quote);
    const overlapCount = [...claimTerms].filter((term) => quoteTerms.has(term)).length;
    const lexicalOverlap = claimTerms.size === 0 ? 0 : overlapCount / claimTerms.size;
    const reviewFlags: string[] = [];

    if (!claimPresentInOutput) reviewFlags.push("claim_not_found_in_generated_item");
    if (references.length === 0) reviewFlags.push("source_quote_not_found");
    if (claimTerms.size === 0 || lexicalOverlap < 0.25) {
      reviewFlags.push("weak_lexical_overlap_review");
    }

    links.push({
      targetType: item.targetType,
      targetIndex: item.targetIndex,
      claimText: item.claimText,
      status: claimPresentInOutput && references.length > 0 ? "evidence_attached" : "unlinked",
      claimPresentInOutput,
      lexicalOverlap: Number(lexicalOverlap.toFixed(3)),
      reviewFlags,
      references,
    });
  }

  return {
    method: "exact_claim_and_quote_link_with_lexical_screen",
    claimCount: links.length,
    linkedClaimCount: links.filter((link) => link.status === "evidence_attached").length,
    reviewClaimCount: links.filter((link) => link.reviewFlags.length > 0).length,
    links,
    limitation: "Evidence attached means the claim text appears in the generated summary/note and the quoted passage exists in the extracted PDF. Lexical overlap is only a weak review signal. This does not establish that the passage logically entails the claim or that the claim is true; semantic verification and expert evaluation are not implemented.",
  };
}

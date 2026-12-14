import type { StudyPackContract } from "@/lib/ai/contracts";
import type { PdfPageSpan } from "@/lib/neural-engine/pdf-source";

export type StudyPackSourceTargetType = "summary" | "note" | "question";
export type SourceMatchStatus = "linked" | "unlinked";

export interface StudyPackSourceReference {
  /** Stable within this exact extracted document version. */
  sourceId: string;
  start: number;
  end: number;
  quote: string;
  pageNumbers: number[];
}

export interface StudyPackSourceLink {
  targetType: StudyPackSourceTargetType;
  targetIndex: number;
  status: SourceMatchStatus;
  references: StudyPackSourceReference[];
}

export interface StudyPackSourceIntelligence {
  method: "exact_text_match";
  sourceLength: number;
  pageCount: number;
  links: StudyPackSourceLink[];
  invalidEvidenceCount: number;
  limitation: string;
}

const MAX_MATCHES_PER_QUOTE = 10;

/**
 * Resolve provider-supplied quotations against the exact extracted source.
 * Offsets are JavaScript string offsets (UTF-16 code units). Page numbers
 * come from the page-preserving PDF extraction map. A match proves only that
 * the quoted text exists in the source;
 * it does not prove that the generated statement is fully supported or true.
 */
export function resolveStudyPackSourceIntelligence(
  sourceText: string,
  pack: StudyPackContract,
  pageSpans: PdfPageSpan[] = [],
): StudyPackSourceIntelligence {
  const targets: Array<{ targetType: StudyPackSourceTargetType; targetIndex: number }> = [
    { targetType: "summary", targetIndex: 0 },
    ...pack.notes.map((_, targetIndex) => ({ targetType: "note" as const, targetIndex })),
    ...pack.questions.map((_, targetIndex) => ({ targetType: "question" as const, targetIndex })),
  ];
  const links: StudyPackSourceLink[] = [];
  let invalidEvidenceCount = 0;

  for (const target of targets) {
    const evidence = (pack.sourceEvidence ?? []).filter(
      (item) => item.targetType === target.targetType && item.targetIndex === target.targetIndex,
    );
    const references: StudyPackSourceReference[] = [];

    for (const item of evidence) {
      let searchFrom = 0;
      let matchCount = 0;
      while (searchFrom <= sourceText.length - item.quote.length && matchCount < MAX_MATCHES_PER_QUOTE) {
        const start = sourceText.indexOf(item.quote, searchFrom);
        if (start === -1) break;
        const end = start + item.quote.length;
        references.push({
          sourceId: `source-${start}-${end}`,
          start,
          end,
          quote: item.quote,
          pageNumbers: pageSpans
            .filter((page) => page.start < page.end && start < page.end && end > page.start)
            .map((page) => page.pageNumber),
        });
        matchCount += 1;
        searchFrom = end;
      }
      if (matchCount === 0) invalidEvidenceCount += 1;
    }

    links.push({
      ...target,
      status: references.length > 0 ? "linked" : "unlinked",
      references,
    });
  }

  for (const item of pack.sourceEvidence ?? []) {
    const validTarget = item.targetType === "summary"
      ? item.targetIndex === 0
      : item.targetType === "note"
        ? item.targetIndex < pack.notes.length
        : item.targetIndex < pack.questions.length;
    if (!validTarget) invalidEvidenceCount += 1;
  }

  return {
    method: "exact_text_match",
    sourceLength: sourceText.length,
    pageCount: pageSpans.length,
    links,
    invalidEvidenceCount,
    limitation: "A text match confirms only that the quoted passage exists in the extracted source. It does not establish that the generated content is fully supported, accurate, or complete. Character offsets refer to the joined extracted text. Page numbers are the original one-based PDF page positions.",
  };
}

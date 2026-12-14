export interface PdfPageSpan {
  pageNumber: number;
  start: number;
  end: number;
}

export interface PageAwarePdfSource {
  text: string;
  pageSpans: PdfPageSpan[];
}

/**
 * Build the exact text sent to the AI while preserving each PDF page's
 * character range. Page numbers are one-based PDF page positions.
 */
export function createPageAwarePdfSource(pageTexts: string[]): PageAwarePdfSource {
  const safePages = pageTexts.map((page) => (typeof page === "string" ? page : ""));
  const joined = safePages.join("\n");
  const leadingTrim = joined.length - joined.trimStart().length;
  const text = joined.trim();
  const pageSpans: PdfPageSpan[] = [];
  let cursor = 0;

  for (let index = 0; index < safePages.length; index += 1) {
    const pageText = safePages[index];
    const rawStart = cursor;
    const rawEnd = rawStart + pageText.length;
    const start = Math.max(0, Math.min(text.length, rawStart - leadingTrim));
    const end = Math.max(start, Math.min(text.length, rawEnd - leadingTrim));

    pageSpans.push({
      pageNumber: index + 1,
      start,
      end,
    });

    cursor = rawEnd + 1;
  }

  return { text, pageSpans };
}

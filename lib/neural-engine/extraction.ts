export interface PdfPageText {
  pageNumber: number;
  text: string;
  truncated: boolean;
}

export interface PdfExtractionSummary {
  pages: number;
  words: number;
  preview: string;
  truncated: boolean;
  pageTexts: PdfPageText[];
}

export const PDF_PREVIEW_MAX_CHARS = 2_000;
export const PDF_PAGE_TEXT_MAX_TOTAL_CHARS = 100_000;
export const PDF_PAGE_TEXT_MAX_PER_PAGE = 4_000;

/**
 * Preserve a bounded, page-addressable text copy for the local reading library.
 * Page numbers remain one-based and blank pages are retained.
 */
export function createPdfPageTextPreviews(
  pageTexts: string[],
  maxTotalChars = PDF_PAGE_TEXT_MAX_TOTAL_CHARS,
): PdfPageText[] {
  let remaining = Math.max(0, Math.min(PDF_PAGE_TEXT_MAX_TOTAL_CHARS, maxTotalChars));
  return pageTexts.slice(0, 300).map((page, index) => {
    const source = typeof page === "string" ? page : "";
    const allowed = Math.min(PDF_PAGE_TEXT_MAX_PER_PAGE, remaining);
    const text = source.slice(0, allowed);
    remaining -= text.length;
    return {
      pageNumber: index + 1,
      text,
      truncated: text.length < source.length,
    };
  });
}

export function createPdfExtractionSummary(
  text: string,
  pages: number,
  words: number,
  pageTexts: string[] = [],
): PdfExtractionSummary {
  const normalizedText = text.replace(/\\s+/g, " ").trim();
  return {
    pages,
    words,
    preview: normalizedText.slice(0, PDF_PREVIEW_MAX_CHARS),
    truncated: normalizedText.length > PDF_PREVIEW_MAX_CHARS,
    pageTexts: createPdfPageTextPreviews(pageTexts),
  };
}

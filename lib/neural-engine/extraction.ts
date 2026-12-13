export interface PdfExtractionSummary {
  pages: number;
  words: number;
  preview: string;
  truncated: boolean;
}

export const PDF_PREVIEW_MAX_CHARS = 2_000;

export function createPdfExtractionSummary(
  text: string,
  pages: number,
  words: number,
): PdfExtractionSummary {
  const normalizedText = text.replace(/\\s+/g, " ").trim();
  return {
    pages,
    words,
    preview: normalizedText.slice(0, PDF_PREVIEW_MAX_CHARS),
    truncated: normalizedText.length > PDF_PREVIEW_MAX_CHARS,
  };
}

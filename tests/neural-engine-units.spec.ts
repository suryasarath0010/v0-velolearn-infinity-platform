import { expect, test } from "@playwright/test";
import {
  createPdfExtractionSummary,
  PDF_PREVIEW_MAX_CHARS,
} from "../lib/neural-engine/extraction";

test.describe("PDF extraction summary", () => {
  test("normalizes whitespace while preserving page and word counts", () => {
    expect(
      createPdfExtractionSummary("  cell\n division   basics ", 2, 3),
    ).toEqual({
      pages: 2,
      words: 3,
      preview: "cell division basics",
      truncated: false,
    });
  });

  test("bounds previews and marks truncated content", () => {
    const source = "x".repeat(PDF_PREVIEW_MAX_CHARS + 25);
    const result = createPdfExtractionSummary(source, 4, 500);

    expect(result.preview).toHaveLength(PDF_PREVIEW_MAX_CHARS);
    expect(result.truncated).toBe(true);
    expect(result.pages).toBe(4);
    expect(result.words).toBe(500);
  });
});

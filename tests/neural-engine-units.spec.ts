import { expect, test } from "@playwright/test";
import {
  createPdfExtractionSummary,
  createPdfPageTextPreviews,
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
      pageTexts: [],
    });
  });

  test("bounds previews and marks truncated content", () => {
    const source = "x".repeat(PDF_PREVIEW_MAX_CHARS + 25);
    const result = createPdfExtractionSummary(source, 4, 500);

    expect(result.preview).toHaveLength(PDF_PREVIEW_MAX_CHARS);
    expect(result.truncated).toBe(true);
    expect(result.pages).toBe(4);
    expect(result.words).toBe(500);
    expect(result.pageTexts).toEqual([]);
  });

  test("preserves original page numbers and bounds page text previews", () => {
    const result = createPdfExtractionSummary(
      "page one page two page three",
      3,
      6,
      ["first page text", "", "x".repeat(5_000)],
    );
    expect(result.pageTexts).toHaveLength(3);
    expect(result.pageTexts[0]).toEqual({
      pageNumber: 1,
      text: "first page text",
      truncated: false,
    });
    expect(result.pageTexts[1]).toEqual({
      pageNumber: 2,
      text: "",
      truncated: false,
    });
    expect(result.pageTexts[2].pageNumber).toBe(3);
    expect(result.pageTexts[2].text).toHaveLength(4_000);
    expect(result.pageTexts[2].truncated).toBe(true);
  });

  test("applies a shared total character budget across pages", () => {
    const result = createPdfPageTextPreviews(["abc", "def", "ghi"], 5);
    expect(result.map((page) => page.text)).toEqual(["abc", "de", ""]);
    expect(result.map((page) => page.truncated)).toEqual([false, true, true]);
  });
});

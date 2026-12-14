import { expect, test } from "@playwright/test";
import { createPageAwarePdfSource } from "../lib/neural-engine/pdf-source";

test.describe("page-aware PDF source extraction", () => {
  test("preserves one-based page spans in the exact joined text", () => {
    const result = createPageAwarePdfSource([
      "First page has photosynthesis.",
      "Second page explains chlorophyll.",
      "Third page has sunlight.",
    ]);

    expect(result.text).toBe(
      "First page has photosynthesis.\nSecond page explains chlorophyll.\nThird page has sunlight.",
    );
    expect(result.pageSpans).toEqual([
      { pageNumber: 1, start: 0, end: 30 },
      { pageNumber: 2, start: 31, end: 64 },
      { pageNumber: 3, start: 65, end: 89 },
    ]);

    for (const span of result.pageSpans) {
      expect(result.text.slice(span.start, span.end)).not.toContain("\n");
    }
  });

  test("accounts for leading and trailing document whitespace", () => {
    const result = createPageAwarePdfSource(["  first page  ", " second page "]);
    expect(result.text).toBe("first page  \n second page");
    expect(result.text.slice(result.pageSpans[0].start, result.pageSpans[0].end)).toBe("first page  ");
    expect(result.text.slice(result.pageSpans[1].start, result.pageSpans[1].end)).toBe(" second page");
  });

  test("keeps blank pages in the original page numbering", () => {
    const result = createPageAwarePdfSource(["page one", "", "page three"]);
    expect(result.pageSpans.map((page) => page.pageNumber)).toEqual([1, 2, 3]);
    expect(result.pageSpans[1].start).toBe(result.pageSpans[1].end);
    expect(result.text).toBe("page one\n\npage three");
  });

  test("handles an entirely blank document safely", () => {
    const result = createPageAwarePdfSource(["  ", ""]);
    expect(result.text).toBe("");
    expect(result.pageSpans).toHaveLength(2);
    expect(result.pageSpans.every((page) => page.start === 0 && page.end === 0)).toBe(true);
  });
});

import { expect, test } from "@playwright/test";
import { parseStudyPackOutput } from "../lib/ai/contracts";
import { resolveStudyPackSourceIntelligence } from "../lib/ai/source-intelligence";
import { createPageAwarePdfSource } from "../lib/neural-engine/pdf-source";

const source = "Photosynthesis is the process by which green plants make food using sunlight. Chlorophyll absorbs light energy.";

test.describe("Study Pack source intelligence", () => {
  test("resolves exact source quotations to verified character offsets", () => {
    const pack = parseStudyPackOutput({
      summary: "Plants use sunlight to make food.",
      notes: ["Chlorophyll absorbs light energy."],
      questions: ["What is photosynthesis?"],
      sourceEvidence: [
        { targetType: "summary", targetIndex: 0, quote: "green plants make food using sunlight" },
        { targetType: "note", targetIndex: 0, quote: "Chlorophyll absorbs light energy" },
      ],
    });
    const result = resolveStudyPackSourceIntelligence(source, pack);
    const summary = result.links.find((link) => link.targetType === "summary");
    const note = result.links.find((link) => link.targetType === "note");
    expect(summary?.status).toBe("linked");
    expect(note?.status).toBe("linked");
    for (const link of result.links) {
      for (const reference of link.references) {
        expect(source.slice(reference.start, reference.end)).toBe(reference.quote);
        expect(reference.sourceId).toBe(`source-${reference.start}-${reference.end}`);
      }
    }
  });

  test("does not accept fabricated quotations or invented offsets", () => {
    const pack = parseStudyPackOutput({
      summary: "The moon produces sunlight.",
      notes: ["A note without a source quotation."],
      questions: [],
      sourceEvidence: [
        { targetType: "summary", targetIndex: 0, quote: "The moon produces its own light" },
      ],
    });
    const result = resolveStudyPackSourceIntelligence(source, pack);
    expect(result.links.find((link) => link.targetType === "summary")?.status).toBe("unlinked");
    expect(result.invalidEvidenceCount).toBe(1);
  });

  test("marks every item without evidence as unlinked rather than claiming support", () => {
    const pack = parseStudyPackOutput({
      summary: "A summary.",
      notes: ["A note."],
      questions: ["A question?"],
    });
    const result = resolveStudyPackSourceIntelligence(source, pack);
    expect(result.links).toHaveLength(3);
    expect(result.links.every((link) => link.status === "unlinked")).toBe(true);
  });

  test("rejects malformed or excessive evidence payloads", () => {
    expect(() => parseStudyPackOutput({
      summary: "A summary.",
      notes: ["A note."],
      questions: [],
      sourceEvidence: [{ targetType: "note", targetIndex: -1, quote: "invalid" }],
    })).toThrow();
    expect(() => parseStudyPackOutput({
      summary: "A summary.",
      notes: ["A note."],
      questions: [],
      sourceEvidence: Array.from({ length: 101 }, () => ({
        targetType: "note",
        targetIndex: 0,
        quote: "A quoted source passage.",
      })),
    })).toThrow();
  });

  test("records repeated exact matches without inventing page numbers", () => {
    const repeatedSource = "Key concept appears. Key concept appears.";
    const pack = parseStudyPackOutput({
      summary: "Key concept.",
      notes: ["Another note."],
      questions: [],
      sourceEvidence: [{ targetType: "summary", targetIndex: 0, quote: "Key concept" }],
    });
    const result = resolveStudyPackSourceIntelligence(pageAware.text, pack, pageAware.pageSpans);
    const summary = result.links.find((link) => link.targetType === "summary");
    const note = result.links.find((link) => link.targetType === "note");
    expect(result.pageCount).toBe(2);
    expect(summary?.references[0].pageNumbers).toEqual([1]);
    expect(note?.references[0].pageNumbers).toEqual([2]);
  });
});

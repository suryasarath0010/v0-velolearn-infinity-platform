import { expect, test } from "@playwright/test";
import { parseStudyPackOutput } from "../lib/ai/contracts";
import { evaluateClaimGrounding } from "../lib/ai/claim-grounding";
import { createPageAwarePdfSource } from "../lib/neural-engine/pdf-source";

test.describe("claim-level grounding", () => {
  const pageAware = createPageAwarePdfSource([
    "Photosynthesis is the process by which green plants make food using sunlight.",
    "Chlorophyll absorbs light energy for photosynthesis.",
  ]);

  test("links a claim found in the generated note to an exact source quote and page", () => {
    const pack = parseStudyPackOutput({
      summary: "Green plants make food using sunlight.",
      notes: ["Chlorophyll absorbs light energy for photosynthesis."],
      questions: [],
      claimEvidence: [{
        targetType: "note",
        targetIndex: 0,
        claimText: "Chlorophyll absorbs light energy",
        quote: "Chlorophyll absorbs light energy for photosynthesis",
      }],
    });
    const result = evaluateClaimGrounding(pageAware.text, pack, pageAware.pageSpans);
    expect(result.claimCount).toBe(1);
    expect(result.linkedClaimCount).toBe(1);
    expect(result.links[0].status).toBe("evidence_attached");
    expect(result.links[0].claimPresentInOutput).toBe(true);
    expect(result.links[0].references[0].pageNumbers).toEqual([2]);
    expect(result.links[0].lexicalOverlap).toBeGreaterThan(0.25);
  });

  test("does not link a claim absent from its generated item", () => {
    const pack = parseStudyPackOutput({
      summary: "Green plants make food.",
      notes: ["Chlorophyll absorbs light energy."],
      questions: [],
      claimEvidence: [{
        targetType: "note",
        targetIndex: 0,
        claimText: "The moon creates its own sunlight",
        quote: "Chlorophyll absorbs light energy",
      }],
    });
    const result = evaluateClaimGrounding(pageAware.text, pack, pageAware.pageSpans);
    expect(result.links[0].status).toBe("unlinked");
    expect(result.links[0].reviewFlags).toContain("claim_not_found_in_generated_item");
  });

  test("does not link a fabricated source quotation", () => {
    const pack = parseStudyPackOutput({
      summary: "Green plants make food using sunlight.",
      notes: ["Chlorophyll absorbs light energy."],
      questions: [],
      claimEvidence: [{
        targetType: "summary",
        targetIndex: 0,
        claimText: "Green plants make food",
        quote: "Plants create food from moonlight and starlight",
      }],
    });
    const result = evaluateClaimGrounding(pageAware.text, pack, pageAware.pageSpans);
    expect(result.links[0].status).toBe("unlinked");
    expect(result.links[0].reviewFlags).toContain("source_quote_not_found");
  });

  test("flags weak lexical overlap for review without claiming a false verdict", () => {
    const pack = parseStudyPackOutput({
      summary: "Green plants make food using sunlight.",
      notes: ["Chlorophyll absorbs light energy."],
      questions: [],
      claimEvidence: [{
        targetType: "summary",
        targetIndex: 0,
        claimText: "Green plants make food",
        quote: "Chlorophyll absorbs light energy for photosynthesis",
      }],
    });
    const result = evaluateClaimGrounding(pageAware.text, pack, pageAware.pageSpans);
    expect(result.links[0].status).toBe("evidence_attached");
    expect(result.links[0].reviewFlags).toContain("weak_lexical_overlap_review");
    expect(result.reviewClaimCount).toBe(1);
  });

  test("rejects malformed or excessive claim evidence", () => {
    expect(() => parseStudyPackOutput({
      summary: "A summary.",
      notes: ["A note."],
      questions: [],
      claimEvidence: [{
        targetType: "note",
        targetIndex: -1,
        claimText: "This claim is long enough",
        quote: "This quote is long enough",
      }],
    })).toThrow();

    expect(() => parseStudyPackOutput({
      summary: "A summary.",
      notes: ["A note."],
      questions: [],
      claimEvidence: Array.from({ length: 201 }, () => ({
        targetType: "note",
        targetIndex: 0,
        claimText: "This claim is long enough",
        quote: "This quote is long enough",
      })),
    })).toThrow();
  });

  test("counts invalid target references as unlinked", () => {
    const pack = parseStudyPackOutput({
      summary: "A summary.",
      notes: ["A note."],
      questions: [],
      claimEvidence: [{
        targetType: "note",
        targetIndex: 3,
        claimText: "This claim is long enough",
        quote: "This quote is long enough",
      }],
    });
    const result = evaluateClaimGrounding(pageAware.text, pack, pageAware.pageSpans);
    expect(result.links[0].status).toBe("unlinked");
    expect(result.links[0].reviewFlags).toContain("claim_not_found_in_generated_item");
  });
});

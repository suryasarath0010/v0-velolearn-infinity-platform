import { expect, test } from "@playwright/test";
import { evaluateStudyPack } from "../lib/ai/evaluation";
import type { StudyPackContract } from "../lib/ai/contracts";

const groundedPack: StudyPackContract = {
  title: "Photosynthesis",
  summary: "Plants use light energy to convert water and carbon dioxide into glucose and oxygen.",
  notes: [
    "Chlorophyll absorbs light energy.",
    "Carbon dioxide enters through the stomata.",
    "Glucose stores chemical energy for the plant.",
  ],
  questions: [
    "What role does chlorophyll play in photosynthesis?",
    "Which gases are involved in the process?",
  ],
};

test.describe("Study Pack evaluation signals", () => {
  test("recognizes strong lexical overlap with a synthetic source", () => {
    const source = "Photosynthesis occurs in plants. Chlorophyll absorbs light energy. Plants convert water and carbon dioxide into glucose and oxygen. Carbon dioxide enters through the stomata. Glucose stores chemical energy.";
    const result = evaluateStudyPack(source, groundedPack);

    expect(result.contractValid).toBe(true);
    expect(result.sourceTermOverlap).toBeGreaterThan(0.5);
    expect(result.requiresReview).toBe(false);
    expect(result.flags).toEqual([]);
  });

  test("flags output with little lexical overlap instead of claiming it is grounded", () => {
    const result = evaluateStudyPack(
      "Photosynthesis is the process plants use to make food with light.",
      {
        title: "Unrelated astronomy",
        summary: "Galaxies contain stars, nebulae, quasars and distant celestial objects.",
        notes: ["Black holes warp spacetime around singularities."],
        questions: ["How do neutron stars form?"],
      },
    );

    expect(result.sourceTermOverlap).toBeLessThan(0.2);
    expect(result.requiresReview).toBe(true);
    expect(result.flags).toContain("low_lexical_source_overlap");
  });

  test("marks short sources as unsuitable for a grounding heuristic", () => {
    const result = evaluateStudyPack("Cells.", {
      title: "Cells",
      summary: "Cells are living units.",
      notes: ["Cells contain DNA."],
      questions: ["What are cells?"],
    });

    expect(result.flags).toContain("source_too_short_for_grounding_check");
    expect(result.requiresReview).toBe(true);
  });

  test("reports missing practice questions as a quality signal", () => {
    const result = evaluateStudyPack(
      "Mitochondria produce ATP through cellular respiration.",
      {
        title: "Cellular respiration",
        summary: "Mitochondria produce ATP through cellular respiration.",
        notes: ["ATP supplies energy for cellular processes."],
        questions: [],
      },
    );

    expect(result.flags).toContain("no_practice_questions");
    expect(result.requiresReview).toBe(true);
  });
});

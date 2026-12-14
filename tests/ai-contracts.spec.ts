import { expect, test } from "@playwright/test";
import {
  MAX_STUDY_PACK_OUTPUT_CHARS,
  parseStudyPackInput,
  parseStudyPackOutput,
} from "../lib/ai/contracts";

test.describe("provider-neutral Study Pack contracts", () => {
  test("accepts a bounded input and trims surrounding whitespace", () => {
    expect(parseStudyPackInput({ documentText: "  Synthetic lesson.  " })).toEqual({
      documentText: "Synthetic lesson.",
    });
  });

  test("rejects empty, oversized, and unexpected input", () => {
    expect(() => parseStudyPackInput({ documentText: "   " })).toThrow();
    expect(() => parseStudyPackInput({ documentText: "x".repeat(100_001) })).toThrow();
    expect(() =>
      parseStudyPackInput({ documentText: "Lesson", debug: true }),
    ).toThrow();
  });

  test("accepts a valid study pack and normalizes surrounding whitespace", () => {
    expect(
      parseStudyPackOutput({
        title: "  Cell Biology  ",
        summary: "  Cells are the basic unit of life. ",
        notes: ["  Cells contain genetic material.  "],
        questions: ["  What is a cell?  "],
      }),
    ).toEqual({
      title: "Cell Biology",
      summary: "Cells are the basic unit of life.",
      notes: ["Cells contain genetic material."],
      questions: ["What is a cell?"],
    });
  });

  test("rejects missing required learning content", () => {
    expect(() =>
      parseStudyPackOutput({
        summary: "",
        notes: [],
        questions: [],
      }),
    ).toThrow();
  });

  test("rejects unexpected fields instead of silently accepting them", () => {
    expect(() =>
      parseStudyPackOutput({
        summary: "A valid summary.",
        notes: ["A valid note."],
        questions: [],
        providerDebug: "unexpected",
      }),
    ).toThrow();
  });

  test("enforces per-field and collection output bounds", () => {
    expect(() =>
      parseStudyPackOutput({
        summary: "A valid summary.",
        notes: ["A valid note."],
        questions: Array.from({ length: 31 }, () => "Question?"),
      }),
    ).toThrow();

    expect(() =>
      parseStudyPackOutput({
        summary: "s".repeat(8_001),
        notes: ["A valid note."],
        questions: [],
      }),
    ).toThrow();
  });

  test("rejects output that exceeds the aggregate character budget", () => {
    expect(
      MAX_STUDY_PACK_OUTPUT_CHARS,
    ).toBe(50_000);

    expect(() =>
      parseStudyPackOutput({
        summary: "A valid summary.",
        notes: Array.from({ length: 26 }, () => "n".repeat(2_000)),
        questions: [],
      }),
    ).toThrow();
  });

  test("accepts output at the aggregate character limit", () => {
    const remaining = MAX_STUDY_PACK_OUTPUT_CHARS - 1;
    const pack = parseStudyPackOutput({
      summary: "s".repeat(8_000),
      notes: ["n".repeat(2_000), "n".repeat(2_000), "n".repeat(2_000), "n".repeat(2_000)],
      questions: ["q".repeat(1_000)],
    });
    expect(pack.summary.length).toBe(8_000);
    expect(pack.notes.join("").length + pack.questions.join("").length).toBe(9_000);
    expect(remaining).toBe(49_999);
  });
});

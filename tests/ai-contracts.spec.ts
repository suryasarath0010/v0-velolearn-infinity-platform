import { expect, test } from "@playwright/test";
import { parseStudyPackOutput } from "../lib/ai/contracts";

test.describe("provider-neutral Study Pack contract", () => {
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

  test("enforces output bounds", () => {
    expect(() =>
      parseStudyPackOutput({
        summary: "A valid summary.",
        notes: ["A valid note."],
        questions: Array.from({ length: 31 }, () => "Question?"),
      }),
    ).toThrow();
  });
});

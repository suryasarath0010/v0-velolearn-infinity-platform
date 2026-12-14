import { expect, test } from "@playwright/test";
import {
  MAX_STUDY_PACK_OUTPUT_CHARS,
  getPlanEntitlements,
} from "../lib/entitlements/catalog";
import {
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
    expect(() => parseStudyPackInput({ documentText: "Lesson", debug: true })).toThrow();
  });

  test("accepts a valid study pack and normalizes surrounding whitespace", () => {
    expect(parseStudyPackOutput({
      title: "  Cell Biology  ",
      summary: "  Cells are the basic unit of life. ",
      notes: ["  Cells contain genetic material.  "],
      questions: ["  What is a cell?  "],
    })).toEqual({
      title: "Cell Biology",
      summary: "Cells are the basic unit of life.",
      notes: ["Cells contain genetic material."],
      questions: ["What is a cell?"],
    });
  });

  test("rejects missing required learning content and unexpected fields", () => {
    expect(() => parseStudyPackOutput({ summary: "", notes: [], questions: [] })).toThrow();
    expect(() => parseStudyPackOutput({
      summary: "A valid summary.",
      notes: ["A valid note."],
      questions: [],
      providerDebug: "unexpected",
    })).toThrow();
  });

  test("enforces per-field and collection output bounds", () => {
    expect(() => parseStudyPackOutput({
      summary: "A valid summary.",
      notes: ["A valid note."],
      questions: Array.from({ length: 31 }, () => "Question?"),
    })).toThrow();
    expect(() => parseStudyPackOutput({
      summary: "s".repeat(8_001),
      notes: ["A valid note."],
      questions: [],
    })).toThrow();
  });

  test("enforces the platform-wide hard output ceiling", () => {
    expect(MAX_STUDY_PACK_OUTPUT_CHARS).toBe(100_000);
    expect(() => parseStudyPackOutput({
      summary: "s".repeat(8_000),
      notes: Array.from({ length: 40 }, () => "n".repeat(2_000)),
      questions: Array.from({ length: 13 }, () => "q".repeat(1_000)),
    })).toThrow();
  });

  test("enforces the selected plan's output cap", () => {
    const output = {
      summary: "s".repeat(8_000),
      notes: ["n".repeat(1_000)],
      questions: [],
    };
    expect(() => parseStudyPackOutput(
      output,
      getPlanEntitlements("free").ai.studyPackOutputChars,
    )).toThrow();
    expect(parseStudyPackOutput(
      output,
      getPlanEntitlements("plus").ai.studyPackOutputChars,
    ).summary.length).toBe(8_000);
  });

  test("unknown or absent plans safely receive Free entitlements", () => {
    expect(getPlanEntitlements("untrusted-plan")).toEqual(getPlanEntitlements("free"));
    expect(getPlanEntitlements(undefined)).toEqual(getPlanEntitlements("free"));
  });

  test("tier caps are ordered and never exceed the platform ceiling", () => {
    const limits = ["free", "plus", "pro", "ultra"].map(
      (plan) => getPlanEntitlements(plan).ai.studyPackOutputChars,
    );
    expect(limits).toEqual([8_000, 20_000, 50_000, 100_000]);
    expect(Math.max(...limits)).toBe(MAX_STUDY_PACK_OUTPUT_CHARS);
  });
});

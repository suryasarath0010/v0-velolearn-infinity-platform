import { expect, test } from "@playwright/test";
import {
  AiRequestAbortedError,
  generateStudyPackWithProvider,
  type AiProvider,
} from "../lib/ai/provider";

const validOutput = {
  title: "Cell Biology",
  summary: "Cells are the basic unit of life.",
  notes: ["Cells contain genetic material."],
  questions: ["What is a cell?"],
};

test.describe("provider-neutral AI orchestration boundary", () => {
  test("validates output returned by an adapter", async () => {
    const provider: AiProvider = {
      id: "test-provider",
      generateStudyPack: async () => validOutput,
    };

    await expect(
      generateStudyPackWithProvider(provider, {
        documentText: "Synthetic biology lesson.",
        signal: new AbortController().signal,
      }),
    ).resolves.toEqual(validOutput);
  });

  test("rejects malformed provider output", async () => {
    const provider: AiProvider = {
      id: "test-provider",
      generateStudyPack: async () => ({ summary: "", notes: [], questions: [] }),
    };

    await expect(
      generateStudyPackWithProvider(provider, {
        documentText: "Synthetic biology lesson.",
        signal: new AbortController().signal,
      }),
    ).rejects.toThrow();
  });

  test("does not call an adapter when the request is already cancelled", async () => {
    let called = false;
    const controller = new AbortController();
    controller.abort();
    const provider: AiProvider = {
      id: "test-provider",
      generateStudyPack: async () => {
        called = true;
        return validOutput;
      },
    };

    await expect(
      generateStudyPackWithProvider(provider, {
        documentText: "Synthetic biology lesson.",
        signal: controller.signal,
      }),
    ).rejects.toBeInstanceOf(AiRequestAbortedError);
    expect(called).toBe(false);
  });

  test("discards output if cancellation occurs while the adapter runs", async () => {
    const controller = new AbortController();
    const provider: AiProvider = {
      id: "test-provider",
      generateStudyPack: async () => {
        controller.abort();
        return validOutput;
      },
    };

    await expect(
      generateStudyPackWithProvider(provider, {
        documentText: "Synthetic biology lesson.",
        signal: controller.signal,
      }),
    ).rejects.toBeInstanceOf(AiRequestAbortedError);
  });
});

import { expect, test } from "@playwright/test";
import { createAiProviderRegistry } from "../lib/ai/registry";
import {
  AiNotConfiguredError,
  createNeuralEngine,
  generateStudyPack,
  isAiConfigured,
} from "../lib/neural-engine/ai";
import type { AiProvider } from "../lib/ai/provider";

const validOutput = {
  title: "Cell Biology",
  summary: "Cells are the basic unit of life.",
  notes: ["Cells contain genetic material."],
  questions: ["What is a cell?"],
};

function provider(id: string): AiProvider {
  return {
    id,
    generateStudyPack: async () => validOutput,
  };
}

test.describe("Neural Engine provider composition", () => {
  test("the application default remains honestly unconfigured", async () => {
    expect(isAiConfigured()).toBe(false);
    await expect(
      generateStudyPack("Synthetic lesson.", new AbortController().signal),
    ).rejects.toBeInstanceOf(AiNotConfiguredError);
  });

  test("requires an explicitly selected registered provider", async () => {
    const registry = createAiProviderRegistry([provider("test-provider")]);
    const engine = createNeuralEngine(registry);

    expect(engine.isConfigured()).toBe(false);
    await expect(
      engine.generateStudyPack("Synthetic lesson.", new AbortController().signal),
    ).rejects.toBeInstanceOf(AiNotConfiguredError);
  });

  test("uses the explicitly selected provider through shared validation", async () => {
    const registry = createAiProviderRegistry([provider("test-provider")]);
    const engine = createNeuralEngine(registry, "test-provider");

    expect(engine.isConfigured()).toBe(true);
    await expect(
      engine.generateStudyPack("Synthetic lesson.", new AbortController().signal),
    ).resolves.toEqual(validOutput);
  });

  test("does not claim configuration for an unknown provider selection", async () => {
    const registry = createAiProviderRegistry([provider("test-provider")]);
    const engine = createNeuralEngine(registry, "unknown-provider");

    expect(engine.isConfigured()).toBe(false);
    await expect(
      engine.generateStudyPack("Synthetic lesson.", new AbortController().signal),
    ).rejects.toBeInstanceOf(AiNotConfiguredError);
  });
});

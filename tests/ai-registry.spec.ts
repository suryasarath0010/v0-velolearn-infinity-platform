import { expect, test } from "@playwright/test";
import {
  AiProviderNotFoundError,
  createAiProviderRegistry,
  InvalidAiProviderRegistryError,
} from "../lib/ai/registry";
import type { AiProvider } from "../lib/ai/provider";

function provider(id: string): AiProvider {
  return {
    id,
    generateStudyPack: async () => ({
      summary: "Synthetic summary.",
      notes: ["Synthetic note."],
      questions: [],
    }),
  };
}

test.describe("explicit AI provider registry", () => {
  test("starts empty and does not enable a provider by default", () => {
    const registry = createAiProviderRegistry();

    expect(registry.list()).toEqual([]);
    expect(() => registry.get("openai")).toThrow(AiProviderNotFoundError);
  });

  test("does not echo an unknown provider ID in lookup errors", () => {
    const registry = createAiProviderRegistry();
    let message = "";

    try {
      registry.get("private-provider-id");
    } catch (error) {
      message = error instanceof Error ? error.message : "";
    }

    expect(message).toBe("The requested AI provider is not registered.");
    expect(message).not.toContain("private-provider-id");
  });

  test("resolves only explicitly registered providers", () => {
    const openai = provider("openai");
    const registry = createAiProviderRegistry([openai]);

    expect(registry.get("openai")).toBe(openai);
    expect(registry.list()).toEqual(["openai"]);
    expect(() => registry.get("anthropic")).toThrow(AiProviderNotFoundError);
  });

  test("rejects duplicate provider IDs", () => {
    expect(() =>
      createAiProviderRegistry([provider("openai"), provider("openai")]),
    ).toThrow(InvalidAiProviderRegistryError);
  });

  test("rejects malformed or unsafe provider IDs", () => {
    for (const id of ["", "OpenAI", "provider name", "../provider"]) {
      expect(() => createAiProviderRegistry([provider(id)])).toThrow(
        InvalidAiProviderRegistryError,
      );
    }
  });

  test("returns an immutable list of registered IDs", () => {
    const registry = createAiProviderRegistry([
      provider("openai"),
      provider("anthropic"),
    ]);
    const ids = registry.list();

    expect(ids).toEqual(["openai", "anthropic"]);
    expect(Object.isFrozen(ids)).toBe(true);
  });
});

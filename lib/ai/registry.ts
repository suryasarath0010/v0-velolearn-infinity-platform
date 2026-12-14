import type { AiProvider } from "@/lib/ai/provider";

export class AiProviderNotFoundError extends Error {
  constructor(providerId: string) {
    super(`AI provider "${providerId}" is not registered.`);
    this.name = "AiProviderNotFoundError";
  }
}

export class InvalidAiProviderRegistryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidAiProviderRegistryError";
  }
}

export interface AiProviderRegistry {
  get(providerId: string): AiProvider;
  list(): readonly string[];
}

/**
 * Build an immutable lookup over explicitly supplied adapters.
 * An empty input is valid and is the safe default: no provider is enabled.
 */
export function createAiProviderRegistry(
  providers: readonly AiProvider[] = [],
): AiProviderRegistry {
  const entries = new Map<string, AiProvider>();

  for (const provider of providers) {
    const id = provider.id;

    if (!/^[a-z0-9][a-z0-9._-]{0,63}$/.test(id)) {
      throw new InvalidAiProviderRegistryError(
        "Provider IDs must be 1-64 lowercase letters, numbers, dots, underscores, or hyphens, and start with a letter or number.",
      );
    }

    if (entries.has(id)) {
      throw new InvalidAiProviderRegistryError(
        `Duplicate AI provider ID: "${id}".`,
      );
    }

    entries.set(id, provider);
  }

  return Object.freeze({
    get(providerId: string): AiProvider {
      const provider = entries.get(providerId);
      if (!provider) {
        throw new AiProviderNotFoundError(providerId);
      }
      return provider;
    },
    list(): readonly string[] {
      return Object.freeze(Array.from(entries.keys()));
    },
  });
}

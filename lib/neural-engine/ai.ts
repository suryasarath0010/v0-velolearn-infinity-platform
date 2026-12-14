// The single place where VeloLearn talks to an AI service.
//
// No AI service is connected in the default application configuration. This
// module composes the provider registry and validated orchestration boundary,
// while keeping the default engine safely unconfigured.

import {
  generateStudyPackWithProvider,
} from "@/lib/ai/provider";
import type { StudyPackContract } from "@/lib/ai/contracts";
import type { AiExecutionOptions } from "@/lib/ai/provider";
import {
  createAiProviderRegistry,
  type AiProviderRegistry,
} from "@/lib/ai/registry";

export type StudyPack = StudyPackContract;

export class AiNotConfiguredError extends Error {
  constructor() {
    super("No AI service is connected yet.");
    this.name = "AiNotConfiguredError";
  }
}

export interface NeuralEngine {
  isConfigured(): boolean;
  generateStudyPack(
    documentText: string,
    signal: AbortSignal,
    options?: AiExecutionOptions,
  ): Promise<StudyPack>;
}

/**
 * Compose an explicit provider registry with one explicitly selected provider.
 * The application default below intentionally selects none.
 */
export function createNeuralEngine(
  registry: AiProviderRegistry,
  selectedProviderId: string | null = null,
): NeuralEngine {
  const isConfigured = () =>
    selectedProviderId !== null && registry.list().includes(selectedProviderId);

  return {
    isConfigured,

    async generateStudyPack(documentText, signal, options) {
      if (!isConfigured() || selectedProviderId === null) {
        throw new AiNotConfiguredError();
      }

      const provider = registry.get(selectedProviderId);
      return generateStudyPackWithProvider(provider, { documentText, signal }, options);
    },
  };
}

// No provider is registered or selected until eligibility, safety, privacy,
// cost, and adult/guardian review gates have been completed.
const defaultNeuralEngine = createNeuralEngine(createAiProviderRegistry());

export function isAiConfigured(): boolean {
  return defaultNeuralEngine.isConfigured();
}

export async function generateStudyPack(
  documentText: string,
  signal: AbortSignal,
  options?: AiExecutionOptions,
): Promise<StudyPack> {
  return defaultNeuralEngine.generateStudyPack(documentText, signal, options);
}

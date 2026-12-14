import type { StudyPackContract } from "@/lib/ai/contracts";

/**
 * The minimal capability VeloLearn requires from an AI adapter.
 *
 * Implementations must keep credentials server-side and return untrusted
 * structured data. The application validates that data before using it.
 */
export interface AiProvider {
  readonly id: string;
  generateStudyPack(input: {
    documentText: string;
    signal: AbortSignal;
  }): Promise<unknown>;
}

export class AiRequestAbortedError extends Error {
  constructor() {
    super("The AI request was cancelled.");
    this.name = "AiRequestAbortedError";
  }
}

/**
 * Shared orchestration boundary for Study Pack generation.
 * Provider-specific adapters plug in here; provider output is never trusted
 * until it passes the shared Study Pack schema.
 */
export async function generateStudyPackWithProvider(
  provider: AiProvider,
  input: { documentText: string; signal: AbortSignal },
): Promise<StudyPackContract> {
  if (input.signal.aborted) {
    throw new AiRequestAbortedError();
  }

  const untrustedOutput = await provider.generateStudyPack(input);

  if (input.signal.aborted) {
    throw new AiRequestAbortedError();
  }

  // Zod validation rejects malformed output and unknown provider-specific keys.
  return parseStudyPackOutput(untrustedOutput);
}

import { parseStudyPackOutput } from "@/lib/ai/contracts";

// The single place where VeloLearn talks to an AI service.
//
// No AI service is connected yet, so this deliberately fails with a clear,
// honest error instead of producing pretend notes. When an approved provider
// is eventually connected, its untrusted structured output must be validated
// with parseStudyPackOutput before it reaches the application.
//
// Keep this seam provider-neutral. Never expose provider credentials to the
// browser or enable a provider without the required adult/legal review.

import type { StudyPackContract } from "@/lib/ai/contracts";

export type StudyPack = StudyPackContract;

export class AiNotConfiguredError extends Error {
  constructor() {
    super("No AI service is connected yet.");
    this.name = "AiNotConfiguredError";
  }
}

// True only once a real AI provider is wired into generateStudyPack().
// While this is false the Neural Engine reports just what it genuinely did:
// it read the document. It never pretends to have written notes.
export function isAiConfigured(): boolean {
  return false;
}

export async function generateStudyPack(
  _documentText: string,
  _signal: AbortSignal,
): Promise<StudyPack> {
  throw new AiNotConfiguredError();
}

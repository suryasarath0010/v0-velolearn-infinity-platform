// The single place where VeloLearn talks to an AI service.
//
// No AI service is connected yet, so this deliberately fails with a clear,
// honest error instead of producing pretend notes. When we choose and connect
// a provider (with a parent or guardian's approval, since it needs an account
// and an API key kept in a private environment variable), only this file
// changes. The rest of the Neural Engine already expects this function.

export interface StudyPack {
  title?: string;
  summary: string;
  notes: string[];
  questions: string[];
}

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

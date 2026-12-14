import { getPlanEntitlements } from "@/lib/entitlements/catalog";
import { STUDY_PACK_SAFETY_INSTRUCTIONS } from "@/lib/ai/safety";
import {
  parseStudyPackInput,
  parseStudyPackOutput,
  type StudyPackContract,
} from "@/lib/ai/contracts";

/** Maximum time a provider adapter may spend on one Study Pack request. */
export const DEFAULT_AI_PROVIDER_TIMEOUT_MS = 30_000;
export const MAX_AI_PROVIDER_TIMEOUT_MS = 120_000;

export interface AiProvider {
  /** Stable, non-secret identifier. Never put credentials in this value. */
  readonly id: string;
  /**
   * Implementations must keep credentials server-side, respect the AbortSignal,
   * and return untrusted structured data for application-level validation.
   */
  generateStudyPack(input: {
    documentText: string;
    /** Separate system/developer policy; never concatenate source text into it. */
    systemInstruction: string;
    signal: AbortSignal;
  }): Promise<unknown>;
}

export class AiRequestAbortedError extends Error {
  constructor() {
    super("The AI request was cancelled.");
    this.name = "AiRequestAbortedError";
  }
}

export class AiRequestTimeoutError extends Error {
  constructor() {
    super("The AI provider request timed out.");
    this.name = "AiRequestTimeoutError";
  }
}

export class AiInputValidationError extends Error {
  constructor() {
    super("The document text could not be validated for AI processing.");
    this.name = "AiInputValidationError";
  }
}

export class AiProviderRequestError extends Error {
  constructor() {
    // Do not surface raw provider errors; they can contain request or account data.
    super("The AI provider could not complete this request.");
    this.name = "AiProviderRequestError";
  }
}

export interface AiExecutionOptions {
  /** Testable/configurable within the hard maximum; defaults to 30 seconds. */
  timeoutMs?: number;
  /** Server-resolved subscription cap; defaults to the Free entitlement. */
  maxOutputChars?: number;
}

/**
 * Shared orchestration boundary for Study Pack generation.
 *
 * It bounds input size, enforces a deadline even when an adapter fails to
 * observe cancellation, passes cancellation through to the adapter, sanitizes
 * provider failures, and validates all returned data.
 */
export async function generateStudyPackWithProvider(
  provider: AiProvider,
  input: { documentText: string; signal: AbortSignal },
  options: AiExecutionOptions = {},
): Promise<StudyPackContract> {
  if (input.signal.aborted) {
    throw new AiRequestAbortedError();
  }

  let documentText: string;
  try {
    ({ documentText } = parseStudyPackInput({
      documentText: input.documentText,
    }));
  } catch {
    // Do not leak Zod issue details or raw input characteristics to callers.
    throw new AiInputValidationError();
  }
  const timeoutMs = options.timeoutMs ?? DEFAULT_AI_PROVIDER_TIMEOUT_MS;
  if (
    !Number.isSafeInteger(timeoutMs) ||
    timeoutMs < 1 ||
    timeoutMs > MAX_AI_PROVIDER_TIMEOUT_MS
  ) {
    throw new RangeError(
      `timeoutMs must be an integer between 1 and ${MAX_AI_PROVIDER_TIMEOUT_MS}.`,
    );
  }

  const controller = new AbortController();
  let timedOut = false;
  let rejectOnAbort: (() => void) | undefined;
  const aborted = new Promise<never>((_, reject) => {
    rejectOnAbort = () => reject(new AiRequestAbortedError());
    controller.signal.addEventListener("abort", rejectOnAbort, { once: true });
  });

  const abortFromCaller = () => controller.abort();
  input.signal.addEventListener("abort", abortFromCaller, { once: true });
  // Register the internal abort listener first, then close the race between
  // the initial check and caller-listener registration.
  if (input.signal.aborted) controller.abort();

  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    if (controller.signal.aborted) throw new AiRequestAbortedError();

    // Invoke synchronously so a cancellation cannot be followed by a deferred
    // adapter invocation in the next microtask.
    const providerPromise = Promise.resolve(
      provider.generateStudyPack({
        documentText,
        systemInstruction: STUDY_PACK_SAFETY_INSTRUCTIONS,
        signal: controller.signal,
      }),
    );
    const providerOutput = await Promise.race([providerPromise, aborted]);

    if (input.signal.aborted) throw new AiRequestAbortedError();
    if (timedOut) throw new AiRequestTimeoutError();

    const maxOutputChars =
      options.maxOutputChars ??
      getPlanEntitlements("free").ai.studyPackOutputChars;
    return parseStudyPackOutput(providerOutput, maxOutputChars);
  } catch (error) {
    if (input.signal.aborted) throw new AiRequestAbortedError();
    if (timedOut) throw new AiRequestTimeoutError();
    if (
      error instanceof AiRequestAbortedError ||
      error instanceof AiRequestTimeoutError
    ) {
      throw error;
    }
    throw new AiProviderRequestError();
  } finally {
    clearTimeout(timeout);
    input.signal.removeEventListener("abort", abortFromCaller);
    if (rejectOnAbort) {
      controller.signal.removeEventListener("abort", rejectOnAbort);
    }
  }
}

import { z } from "zod";

/**
 * Provider-neutral input contract for the first VeloLearn AI learning task.
 * Keep document size bounded before any provider adapter receives the text.
 */
export const MAX_STUDY_PACK_INPUT_CHARS = 100_000;

export const studyPackInputSchema = z
  .object({
    documentText: z.string().trim().min(1).max(MAX_STUDY_PACK_INPUT_CHARS),
  })
  .strict();

/**
 * Provider-neutral contract for the first VeloLearn AI learning task.
 *
 * This schema validates model output at the application boundary. It does not
 * call a provider, establish that generated content is correct, or replace
 * moderation and source-faithfulness checks.
 */
export const studyPackSchema = z
  .object({
    title: z.string().trim().min(1).max(160).optional(),
    summary: z.string().trim().min(1).max(8_000),
    notes: z.array(z.string().trim().min(1).max(2_000)).min(1).max(40),
    questions: z.array(z.string().trim().min(1).max(1_000)).max(30),
  })
  .strict();

export type StudyPackInputContract = z.infer<typeof studyPackInputSchema>;
export type StudyPackContract = z.infer<typeof studyPackSchema>;

/** Parse and bound untrusted input before it reaches a provider adapter. */
export function parseStudyPackInput(input: unknown): StudyPackInputContract {
  return studyPackInputSchema.parse(input);
}

/**
 * Parse untrusted structured output from a future provider adapter.
 * Callers must handle validation errors and must not return raw invalid output.
 */
export function parseStudyPackOutput(input: unknown): StudyPackContract {
  return studyPackSchema.parse(input);
}

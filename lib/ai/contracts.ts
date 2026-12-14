import { z } from "zod";

/**
 * Provider-neutral input contract for the first VeloLearn AI learning task.
 * Keep document size bounded before any provider adapter receives the text.
 */
export const MAX_STUDY_PACK_INPUT_CHARS = 100_000;

/**
 * Bound the complete generated payload, not just each individual field.
 * This protects downstream rendering and transport from unusually large output.
 */
export const MAX_STUDY_PACK_OUTPUT_CHARS = 50_000;

export const studyPackInputSchema = z
  .object({
    documentText: z.string().trim().min(1).max(MAX_STUDY_PACK_INPUT_CHARS),
  })
  .strict();

/**
 * This schema validates untrusted model output at the application boundary.
 * It does not establish factual correctness or replace moderation and
 * source-faithfulness checks.
 */
export const studyPackSchema = z
  .object({
    title: z.string().trim().min(1).max(160).optional(),
    summary: z.string().trim().min(1).max(8_000),
    notes: z.array(z.string().trim().min(1).max(2_000)).min(1).max(40),
    questions: z.array(z.string().trim().min(1).max(1_000)).max(30),
  })
  .strict()
  .superRefine((pack, context) => {
    const totalChars =
      (pack.title?.length ?? 0) +
      pack.summary.length +
      pack.notes.reduce((total, note) => total + note.length, 0) +
      pack.questions.reduce((total, question) => total + question.length, 0);

    if (totalChars > MAX_STUDY_PACK_OUTPUT_CHARS) {
      context.addIssue({
        code: "custom",
        message: "The complete Study Pack exceeds the output size limit.",
      });
    }
  });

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

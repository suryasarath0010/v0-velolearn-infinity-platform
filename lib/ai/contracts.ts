import { z } from "zod";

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

export type StudyPackContract = z.infer<typeof studyPackSchema>;

/**
 * Parse untrusted structured output from a future provider adapter.
 * Callers must handle validation errors and must not return raw invalid output.
 */
export function parseStudyPackOutput(input: unknown): StudyPackContract {
  return studyPackSchema.parse(input);
}

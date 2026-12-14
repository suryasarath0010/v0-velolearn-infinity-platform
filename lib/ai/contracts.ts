import { z } from "zod";
import { MAX_STUDY_PACK_OUTPUT_CHARS } from "@/lib/entitlements/catalog";

/** Maximum extracted text accepted by the first AI learning task. */
export const MAX_STUDY_PACK_INPUT_CHARS = 100_000;

export const studyPackInputSchema = z
  .object({
    documentText: z.string().trim().min(1).max(MAX_STUDY_PACK_INPUT_CHARS),
  })
  .strict();

/**
 * Validates untrusted model output. Structural limits are global safety
 * ceilings; the active server-resolved subscription cap is enforced below.
 */
export const studyPackSchema = z
  .object({
    sourceEvidence: z.array(z.object({
      targetType: z.enum(["summary", "note", "question"]),
      targetIndex: z.number().int().min(0).max(39),
      quote: z.string().trim().min(8).max(600),
    }).strict()).max(100).optional(),
    claimEvidence: z.array(z.object({
      targetType: z.enum(["summary", "note"]),
      targetIndex: z.number().int().min(0).max(39),
      claimText: z.string().trim().min(8).max(600),
      quote: z.string().trim().min(8).max(600),
    }).strict()).max(200).optional(),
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
      pack.questions.reduce((total, question) => total + question.length, 0) +
      (pack.sourceEvidence ?? []).reduce((total, item) => total + item.quote.length, 0) +
      (pack.claimEvidence ?? []).reduce((total, item) => total + item.claimText.length + item.quote.length, 0);

    if (totalChars > MAX_STUDY_PACK_OUTPUT_CHARS) {
      context.addIssue({
        code: "custom",
        message: "The complete Study Pack exceeds the platform output size limit.",
      });
    }
  });

export type StudyPackInputContract = z.infer<typeof studyPackInputSchema>;
export type StudyPackContract = z.infer<typeof studyPackSchema>;

export function parseStudyPackInput(input: unknown): StudyPackInputContract {
  return studyPackInputSchema.parse(input);
}

/** Enforce both the platform-wide hard ceiling and the active plan allowance. */
export function parseStudyPackOutput(
  input: unknown,
  maxOutputChars = MAX_STUDY_PACK_OUTPUT_CHARS,
): StudyPackContract {
  if (
    !Number.isSafeInteger(maxOutputChars) ||
    maxOutputChars < 1 ||
    maxOutputChars > MAX_STUDY_PACK_OUTPUT_CHARS
  ) {
    throw new RangeError("Invalid Study Pack output entitlement.");
  }

  const pack = studyPackSchema.parse(input);
  const totalChars =
    (pack.title?.length ?? 0) +
    pack.summary.length +
    pack.notes.reduce((total, note) => total + note.length, 0) +
    pack.questions.reduce((total, question) => total + question.length, 0) +
    (pack.sourceEvidence ?? []).reduce((total, item) => total + item.quote.length, 0) +
    (pack.claimEvidence ?? []).reduce((total, item) => total + item.claimText.length + item.quote.length, 0);

  if (totalChars > maxOutputChars) {
    throw new Error("Study Pack output exceeds the active plan limit.");
  }
  return pack;
}

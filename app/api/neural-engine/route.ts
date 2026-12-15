import { randomUUID } from "node:crypto";
import { extractText, getDocumentProxy, getMeta } from "unpdf";
import { createPdfExtractionSummary } from "@/lib/neural-engine/extraction";
import {
  AiNotConfiguredError,
  generateStudyPack,
  isAiConfigured,
} from "@/lib/neural-engine/ai";
import {
  MAX_PDF_BYTES,
  MAX_PDF_LABEL,
  MAX_PDF_PAGES,
} from "@/lib/neural-engine/limits";
import { createClient } from "@/lib/supabase/server";
import { consumeSharedRateLimit } from "@/lib/security/rate-limit";
import { isAuthConfigured } from "@/lib/supabase/config";
import { createAdminClient } from "@/lib/supabase/admin";
import { requiresAuthenticatedAiAccess } from "@/lib/neural-engine/access";
import { MAX_STUDY_PACK_INPUT_CHARS } from "@/lib/ai/contracts";
import { resolveStudyPackSourceIntelligence } from "@/lib/ai/source-intelligence";
import { evaluateClaimGrounding } from "@/lib/ai/claim-grounding";
import { createPageAwarePdfSource, type PdfPageSpan } from "@/lib/neural-engine/pdf-source";
import { createProcessingAbortController } from "@/lib/neural-engine/request-cancellation";
import { getPlanEntitlements, type VeloLearnPlanId } from "@/lib/entitlements/catalog";
import { calculateAiCharacterUnits } from "@/lib/entitlements/policy";
import { resolveAiEntitlements } from "@/lib/entitlements/server";
import {
  releaseAiUsage,
  reserveAiUsage,
  settleAiUsage,
} from "@/lib/entitlements/usage";

// This route reads files, so it must run on the Node.js runtime and must never
// be cached (every request is different and may contain someone's study notes).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Room for the form wrapper around the file itself.
const MAX_BODY_BYTES = MAX_PDF_BYTES + 512 * 1024;

function jsonError(message: string, status: number) {
  return Response.json(
    { error: message },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const aiConfigured = isAiConfigured();
  const authConfigured = isAuthConfigured();

  // Never allow anonymous requests to reach a configured AI provider. A
  // deployment may still offer PDF text extraction without AI or auth, but
  // enabling AI requires the authenticated, rate-limited path below.
  if (requiresAuthenticatedAiAccess(aiConfigured, authConfigured)) {
    return jsonError(
      "AI processing is temporarily unavailable until authentication is configured.",
      503,
    );
  }

  let adminClient: ReturnType<typeof createAdminClient> = null;
  let authenticatedUserId: string | null = null;
  let aiPlanId: VeloLearnPlanId = "free";
  let aiOutputLimit = getPlanEntitlements("free").ai.studyPackOutputChars;
  let aiMonthlyLimitUnits = getPlanEntitlements("free").ai.monthlyCharacterUnits;

  if (authConfigured) {
    let data: { user: { id: string } | null };
    let error: unknown;
    try {
      const supabase = await createClient();
      const result = await supabase.auth.getUser();
      data = result.data;
      error = result.error;
    } catch {
      return jsonError("Please sign in to use this feature.", 401);
    }
    if (error || !data.user) {
      return jsonError("Please sign in to use this feature.", 401);
    }

    authenticatedUserId = data.user.id;
    adminClient = createAdminClient();

    const limit = await consumeSharedRateLimit(
      `neural-engine:${data.user.id}`,
      10,
      60,
      adminClient,
    );
    if (!limit.allowed) {
      return jsonError(
        limit.reason === "unavailable"
          ? "Processing is temporarily unavailable."
          : "Too many requests. Please wait before trying again.",
        limit.reason === "unavailable" ? 503 : 429,
      );
    }

    if (aiConfigured) {
      if (!adminClient) {
        return jsonError("AI usage controls are temporarily unavailable.", 503);
      }
      const resolved = await resolveAiEntitlements(adminClient, data.user.id);
      if (!resolved.available) {
        return jsonError("AI subscription controls are temporarily unavailable.", 503);
      }
      aiPlanId = resolved.planId;
      aiOutputLimit = resolved.entitlements.ai.studyPackOutputChars;
      aiMonthlyLimitUnits = resolved.entitlements.ai.monthlyCharacterUnits;
    }
  }

  // 1. Cheap checks first, before reading the upload.
  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return jsonError(
      `This file is too large. The limit is ${MAX_PDF_LABEL} for now.`,
      413,
    );
  }

  const contentType = request.headers.get("content-type") || "";

  // Sources other than PDF (JSON requests for YouTube links, or video/audio
  // files) are not built yet. Say so plainly instead of pretending.
  if (!contentType.includes("multipart/form-data")) {
    return jsonError(
      "This kind of source isn't available yet. PDF documents work today.",
      501,
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("We couldn't read that upload. Please try again.", 400);
  }

  if (formData.get("source") !== "pdf") {
    return jsonError(
      "This kind of source isn't available yet. PDF documents work today.",
      501,
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return jsonError("No file was received. Please choose a PDF.", 400);
  }
  if (file.size === 0) {
    return jsonError("That file is empty.", 400);
  }
  if (file.size > MAX_PDF_BYTES) {
    return jsonError(
      `This file is too large. The limit is ${MAX_PDF_LABEL} for now.`,
      413,
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());

  // Check the real contents, not just the file name: every PDF starts with %PDF-
  const header = new TextDecoder("latin1").decode(bytes.subarray(0, 1024));
  if (!header.includes("%PDF-")) {
    return jsonError("That doesn't look like a PDF document.", 415);
  }

  // 2. Everything is valid, so start streaming real progress. Each event is
  // sent only when that step has truly finished.
  const encoder = new TextEncoder();
  let clientLeft = false;
  const processing = createProcessingAbortController(request.signal);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        if (clientLeft) return;
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
        );
      };
      const fail = (message: string) => send("error", { message });
      const stopped = () => clientLeft || processing.signal.aborted;

      try {
        if (stopped()) return;

        // Stage 1: we have received and validated the document.
        send("stage", { stage: 1 });
        send("stage", { stage: 1, status: "complete" });

        // Stage 2: pull the text out of the PDF.
        send("stage", { stage: 2 });
        let text: string;
        let totalPages: number;
        let pageSpans: PdfPageSpan[] = [];
        let extractedPageTexts: string[] = [];
        let metaTitle: string | undefined;
        try {
          const pdf = await getDocumentProxy(bytes);
          if (pdf.numPages > MAX_PDF_PAGES) {
            fail(
              `This document has ${pdf.numPages} pages. The limit is ${MAX_PDF_PAGES} for now.`,
            );
            return;
          }
          const extracted = await extractText(pdf);
          totalPages = extracted.totalPages;
          extractedPageTexts = Array.isArray(extracted.text)
            ? extracted.text
            : [extracted.text];
          const pageAwareSource = createPageAwarePdfSource(extractedPageTexts);
          text = pageAwareSource.text;
          pageSpans = pageAwareSource.pageSpans;

          const meta = await getMeta(pdf).catch(() => null);
          const infoTitle = (meta?.info as { Title?: unknown } | undefined)
            ?.Title;
          if (typeof infoTitle === "string" && infoTitle.trim()) {
            metaTitle = infoTitle.trim();
          }
        } catch (error) {
          const name = error instanceof Error ? error.name : "";
          fail(
            name === "PasswordException"
              ? "This PDF is password protected. Please remove the password and try again."
              : "We couldn't open this PDF. It may be damaged.",
          );
          return;
        }

        if (stopped()) return;

        const wordCount = text.split(/\s+/).filter(Boolean).length;
        if (wordCount === 0) {
          fail(
            "This PDF has no selectable text. It may be a scan or a set of pictures, and reading those isn't supported yet.",
          );
          return;
        }
        const extraction = createPdfExtractionSummary(
          text,
          totalPages,
          wordCount,
          extractedPageTexts,
        );
        send("stage", { stage: 2, status: "complete" });

        // Without an AI service we stop here and report only what is true:
        // the document was read. No notes, summary or questions are invented.
        if (!aiConfigured) {
          send("complete", {
            title: metaTitle || file.name.replace(/\.pdf$/i, ""),
            extraction,
          });
          return;
        }

        // The extraction route accepts larger PDFs than the first AI task
        // contract. Preserve successful extraction and explain the AI limit
        // instead of allowing a schema error to become a vague provider failure.
        if (text.length > MAX_STUDY_PACK_INPUT_CHARS) {
          send("complete", {
            title: metaTitle || file.name.replace(/\.pdf$/i, ""),
            extraction,
            warning: `We read your PDF, but AI study notes currently support documents up to ${MAX_STUDY_PACK_INPUT_CHARS.toLocaleString()} characters. Try a shorter document.`,
          });
          return;
        }

        // Reserve monthly character allowance atomically before any AI call.
        // Character units are a temporary provider-neutral proxy until a real
        // provider exposes token usage and cost metadata.
        if (!adminClient || !authenticatedUserId) {
          send("complete", {
            title: metaTitle || file.name.replace(/\.pdf$/i, ""),
            extraction,
            warning: "AI usage controls are temporarily unavailable. Please try again later.",
          });
          return;
        }

        const usageRequestId = randomUUID();
        const reservation = await reserveAiUsage(adminClient, {
          requestId: usageRequestId,
          userId: authenticatedUserId,
          planId: aiPlanId,
          inputCharacters: text.length,
          reservedOutputCharacters: aiOutputLimit,
          monthlyLimitUnits: aiMonthlyLimitUnits,
        });

        if (!reservation.allowed) {
          send("complete", {
            title: metaTitle || file.name.replace(/\.pdf$/i, ""),
            extraction,
            warning:
              reservation.reason === "monthly_limit"
                ? "You've reached this plan's monthly AI allowance. Your allowance will renew next month."
                : "AI usage controls are temporarily unavailable. Please try again later.",
          });
          return;
        }

        // Stages 3-5 need an AI service. A failed or cancelled request releases
        // its reservation; successful output is charged only after settlement.
        let usageSettled = false;
        try {
          send("stage", { stage: 3 });
          const pack = await generateStudyPack(text, processing.signal, {
            maxOutputChars: aiOutputLimit,
          });
          if (stopped()) return;

          const outputCharacters =
            (pack.title?.length ?? 0) +
            pack.summary.length +
            pack.notes.reduce((total, note) => total + note.length, 0) +
            pack.questions.reduce((total, question) => total + question.length, 0) +
            (pack.sourceEvidence ?? []).reduce((total, item) => total + item.quote.length, 0) +
            (pack.claimEvidence ?? []).reduce((total, item) => total + item.claimText.length + item.quote.length, 0);
          const actualUsageUnits = calculateAiCharacterUnits(
            text.length,
            outputCharacters,
          );
          if (actualUsageUnits > aiMonthlyLimitUnits) {
            throw new Error("AI monthly allowance exceeded.");
          }
          usageSettled = await settleAiUsage(
            adminClient,
            usageRequestId,
            authenticatedUserId,
            outputCharacters,
          );

          if (!usageSettled) {
            send("complete", {
              title: metaTitle || file.name.replace(/\.pdf$/i, ""),
              extraction,
              warning: "We created your study pack but couldn't confirm its usage record. Please try again later.",
            });
            return;
          }

          send("stage", { stage: 3, status: "complete" });
          send("stage", { stage: 4, status: "complete" });
          send("stage", { stage: 5, status: "complete" });
          const sourceIntelligence = resolveStudyPackSourceIntelligence(text, pack, pageSpans);
          const claimGrounding = evaluateClaimGrounding(text, pack, pageSpans);
          send("complete", {
            title: pack.title || metaTitle || file.name.replace(/\.pdf$/i, ""),
            extraction,
            summary: pack.summary,
            notes: pack.notes,
            questions: pack.questions,
            sourceIntelligence,
            claimGrounding,
          });
        } catch (error) {
          const warning =
            error instanceof AiNotConfiguredError
              ? "We read your PDF, but AI study notes are not available because no AI service is connected. The extracted text is available below."
              : "We read your PDF, but could not create AI study notes this time. The extracted text is available below.";
          send("complete", {
            title: metaTitle || file.name.replace(/\.pdf$/i, ""),
            extraction,
            warning,
          });
        } finally {
          if (!usageSettled) {
            await releaseAiUsage(adminClient, usageRequestId, authenticatedUserId);
          }
        }
      } catch {
        fail("Something went wrong while processing your document.");
      } finally {
        processing.dispose();
        if (!clientLeft) {
          try {
            controller.close();
          } catch {
            // The stream was already closed.
          }
        }
      }
    },
    cancel() {
      clientLeft = true;
      // A stream consumer can disconnect without Request.signal firing.
      // Abort the provider request immediately so adapters can stop network work.
      processing.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}

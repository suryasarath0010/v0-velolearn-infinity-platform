"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CircleAlert,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MAX_PDF_LABEL } from "@/lib/neural-engine/limits";

export type NeuralSource = "pdf" | "video" | "youtube" | "mic";

export interface NeuralSubmission {
  source: NeuralSource;
  file?: File;
  youtubeUrl?: string;
}

export interface NeuralEngineExtraction {
  pages: number;
  words: number;
  preview: string;
  truncated: boolean;
  pageTexts?: Array<{ pageNumber: number; text: string; truncated: boolean }>;
}

export interface NeuralSourceReference {
  sourceId: string;
  start: number;
  end: number;
  quote: string;
  pageNumbers: number[];
}

export interface NeuralSourceLink {
  targetType: "summary" | "note" | "question";
  targetIndex: number;
  status: "linked" | "unlinked";
  references: NeuralSourceReference[];
}

export interface NeuralClaimGroundingLink {
  targetType: "summary" | "note";
  targetIndex: number;
  claimText: string;
  status: "evidence_attached" | "unlinked";
  claimPresentInOutput: boolean;
  lexicalOverlap: number;
  reviewFlags: string[];
  references: NeuralSourceReference[];
}

export interface NeuralClaimGrounding {
  method: "exact_claim_and_quote_link_with_lexical_screen";
  claimCount: number;
  linkedClaimCount: number;
  reviewClaimCount: number;
  links: NeuralClaimGroundingLink[];
  limitation: string;
}

export interface NeuralSourceIntelligence {
  method: "exact_text_match";
  sourceLength: number;
  pageCount: number;
  links: NeuralSourceLink[];
  invalidEvidenceCount: number;
  limitation: string;
}

export interface NeuralEngineResult {
  extraction?: NeuralEngineExtraction;
  sourceIntelligence?: NeuralSourceIntelligence;
  claimGrounding?: NeuralClaimGrounding;
  title?: string;
  summary?: string;
  notes?: string[];
  questions?: string[];
  warning?: string;
}

interface NeuralEngineProps {
  submission: NeuralSubmission;
  onClose: () => void;
  onRetry: () => void;
  onComplete?: (result: NeuralEngineResult) => void;
  onStatusChange?: (visible: boolean) => void;
  onProcessingChange?: (processing: boolean) => void;
}

type EngineStatus = "reading" | "processing" | "complete" | "error" | "cancelled";

const stages = [
  "Reading your source",
  "Extracting content",
  "Understanding key concepts",
  "Generating study notes",
  "Preparing revision questions",
];

export function NeuralEngine({
  submission,
  onClose,
  onRetry,
  onComplete,
  onStatusChange,
  onProcessingChange,
}: NeuralEngineProps) {
  const [status, setStatus] = useState<EngineStatus>("reading");
  const [readProgress, setReadProgress] = useState(0);
  const [activeStage, setActiveStage] = useState(0);
  const [completedStages, setCompletedStages] = useState<number[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [result, setResult] = useState<NeuralEngineResult | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const runIdRef = useRef(0);

  useEffect(() => {
    const runId = ++runIdRef.current;
    const abortController = new AbortController();
    abortRef.current = abortController;

    async function runEngine() {
      try {
        let body: FormData | string;
        const headers: Record<string, string> = {};

        if (submission.file) {
          const bytes = await readFileWithProgress(
            submission.file,
            (progress) => {
              if (runId === runIdRef.current) setReadProgress(progress);
            },
            abortController.signal,
          );
          if (runId !== runIdRef.current) return;

          setStatus("processing");
          setReadProgress(100);

          const formData = new FormData();
          formData.append("source", submission.source);
          formData.append(
            "file",
            new File([bytes], submission.file.name, {
              type: submission.file.type,
            }),
          );
          body = formData;
        } else {
          setStatus("processing");
          setReadProgress(100);
          headers["Content-Type"] = "application/json";
          body = JSON.stringify({
            source: submission.source,
            youtubeUrl: submission.youtubeUrl,
          });
        }

        const response = await fetch("/api/neural-engine", {
          method: "POST",
          headers,
          body,
          signal: abortController.signal,
        });

        if (!response.ok) {
          const message = await readErrorMessage(response);
          throw new Error(message);
        }

        if (!response.body) {
          throw new Error("The Neural Engine returned no processing events.");
        }

        await consumeServerEvents(
          response,
          (event) => {
            if (runId !== runIdRef.current) return;

            if (event.stage >= 1 && event.stage <= stages.length) {
              const stageIndex = event.stage - 1;
              setActiveStage(stageIndex);
              setCompletedStages(
                Array.from({ length: stageIndex }, (_, index) => index),
              );
            }
            if (event.status === "complete" && event.stage) {
              setCompletedStages(
                Array.from({ length: event.stage }, (_, index) => index),
              );
            }
          },
          (engineResult) => {
            if (runId !== runIdRef.current) return;
            setResult(engineResult);
            onComplete?.(engineResult);
            // Only mark the steps that really ran. A document that was just
            // read (no AI) completes steps 1 and 2 and nothing else.
            const hasStudyPack = Boolean(
              engineResult.summary ||
                engineResult.notes?.length ||
                engineResult.questions?.length,
            );
            setCompletedStages(
              hasStudyPack
                ? stages.map((_, index) => index)
                : [0, 1],
            );
            setStatus("complete");
          },
        );
      } catch (error) {
        if (runId !== runIdRef.current) return;
        if (abortController.signal.aborted) {
          setStatus("cancelled");
          return;
        }
        setStatus("error");
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "The Neural Engine could not start.",
        );
      }
    }

    void runEngine();

    return () => {
      abortController.abort();
    };
  }, [submission, onComplete]);

  useEffect(() => {
    onStatusChange?.(true);
    onProcessingChange?.(status === "reading" || status === "processing");
  }, [onStatusChange, onProcessingChange, status]);

  function cancel() {
    runIdRef.current += 1;
    abortRef.current?.abort();
    setStatus("cancelled");
  }

  const hasStudyPack = Boolean(
    result?.summary || result?.notes?.length || result?.questions?.length,
  );

  const progress =
    status === "reading"
      ? readProgress
      : status === "complete" && !result?.extraction
        ? 100
        : Math.round((completedStages.length / stages.length) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.985 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="relative mx-auto mt-2 max-w-xl overflow-hidden rounded-[22px] border border-violet-200/[0.14] bg-[#0b0b12]/95 p-3.5 shadow-2xl shadow-violet-950/20 backdrop-blur-xl md:p-4"
      role="status"
      aria-live="polite"
    >
      <div className="absolute left-1/2 top-0 h-20 w-52 -translate-x-1/2 rounded-full bg-violet-400/[0.08] blur-3xl" />

      <div className="relative flex items-center justify-between gap-4">
        <div>
          <p className="text-[13px] font-semibold tracking-tight text-white">
            Neural Engine
          </p>
          <p className="mt-0.5 text-xs font-medium text-white/65">
            {statusMessage(
              status,
              activeStage,
              Boolean(result?.extraction && !hasStudyPack),
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={status === "processing" || status === "reading" ? cancel : onClose}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/8 bg-white/[0.03] text-white/45 transition-colors hover:border-white/15 hover:text-white"
          aria-label={
            status === "processing" || status === "reading"
              ? "Cancel processing"
              : "Close Neural Engine"
          }
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <AnimatePresence mode="wait">
        {status === "reading" && (
          <motion.div
            key="reading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative mt-3 flex flex-col items-center"
          >
            <NeuralOrb status={status} />
            <p className="mt-2 text-sm font-medium text-white/90">
              Reading your source
            </p>
            <div className="mt-2.5 h-[3px] w-full max-w-md overflow-hidden rounded-full bg-white/[0.07]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 shadow-[0_0_10px_rgba(103,232,249,0.35)]"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.15 }}
              />
            </div>
            <p className="mt-1.5 text-[11px] tabular-nums text-white/55">
              {progress}% · Preparing the engine
            </p>
          </motion.div>
        )}

        {(status === "processing" || status === "reading") &&
          status !== "reading" && (
            <motion.div
              key="processing"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="relative mt-3"
            >
                <div className="mb-2.5 flex flex-col items-center">
                <NeuralOrb
                  status={status}
                  completedStages={completedStages.length}
                />
                  <p className="mt-2 text-sm font-semibold text-violet-100">
                  {stages[activeStage]}
                </p>
              </div>
                <div className="mb-2.5 h-[3px] w-full overflow-hidden rounded-full bg-white/[0.07]">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 shadow-[0_0_10px_rgba(103,232,249,0.35)]"
                    animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                />
              </div>
              <StageList
                activeStage={activeStage}
                completedStages={completedStages}
              />
            </motion.div>
          )}

        {status === "error" && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative mt-6 rounded-2xl border border-rose-400/15 bg-rose-400/[0.05] p-4"
          >
            <div className="flex gap-3">
              <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
              <div>
                <p className="text-sm font-medium text-white/90">
                  We couldn&apos;t process this source
                </p>
                <p className="mt-1 text-xs leading-5 text-white/45">
                  {errorMessage}
                </p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={onRetry}
                className="flex items-center gap-2 rounded-xl bg-violet-400/15 px-4 py-2.5 text-sm font-medium text-violet-100 transition-colors hover:bg-violet-400/20"
              >
                <RotateCcw className="h-4 w-4" />
                Retry
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2.5 text-sm text-white/50 transition-colors hover:text-white"
              >
                Go back
              </button>
            </div>
          </motion.div>
        )}

        {status === "cancelled" && (
          <motion.div
            key="cancelled"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative mt-6 flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.025] p-4"
          >
            <p className="text-sm text-white/55">Processing was cancelled.</p>
            <button
              type="button"
              onClick={onRetry}
              className="text-sm font-medium text-violet-200"
            >
              Try again
            </button>
          </motion.div>
        )}

        {status === "complete" && (
          <motion.div
            key="complete"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="relative mt-3"
          >
            <div className="overflow-hidden rounded-2xl border border-cyan-200/[0.14] bg-gradient-to-br from-violet-400/[0.08] to-cyan-400/[0.05] p-3.5">
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.08, duration: 0.35 }}
                className="flex items-center gap-3"
              >
                <NeuralOrb status={status} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs font-semibold text-cyan-100">
                    <Sparkles className="h-3.5 w-3.5" />
                    {hasStudyPack ? "Study pack ready" : "Document read"}
                  </div>
                  <h3 className="mt-1 truncate text-[15px] font-semibold text-white">
                    {result?.title || "Your learning results"}
                  </h3>
                </div>
              </motion.div>
              {result?.extraction && (
                <div data-testid="extraction-result" className="mt-3">
                  <p className="text-xs text-white/55">
                    {result.extraction.pages}{" "}
                    {result.extraction.pages === 1 ? "page" : "pages"} ·{" "}
                    {result.extraction.words.toLocaleString("en")} words read
                  </p>
                  {result.warning ? (
                    <p
                      role="status"
                      className="mt-3 rounded-xl border border-amber-200/20 bg-amber-300/[0.06] p-3 text-xs leading-5 text-amber-100/85"
                    >
                      {result.warning}
                    </p>
                  ) : !hasStudyPack ? (
                    <p className="mt-3 rounded-xl border border-amber-200/20 bg-amber-300/[0.06] p-3 text-xs leading-5 text-amber-100/85">
                      AI study notes aren&apos;t available yet. VeloLearn has not
                      created any notes, summary or questions from this
                      document. Below is the text we extracted, so you can check
                      it was read correctly.
                    </p>
                  ) : (
                    <p className="mt-3 rounded-xl border border-emerald-200/15 bg-emerald-200/[0.04] p-3 text-xs leading-5 text-emerald-100/80">
                      Your AI study pack is based on this extracted source text.
                    </p>
                  )}
                  <p className="mt-3 text-xs font-medium text-white/40">
                    Extracted text{result.extraction.truncated ? " (first part)" : ""}
                  </p>
                  <div
                    tabIndex={0}
                    aria-label="Extracted text preview"
                    className="mt-1.5 max-h-48 overflow-y-auto rounded-xl border border-white/10 bg-black/30 p-3 text-xs leading-5 text-white/70"
                  >
                    {result.extraction.preview}
                  </div>
                  <button
                    type="button"
                    onClick={onRetry}
                    className="mt-3 rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-white/80 transition-colors hover:border-cyan-300/40 hover:text-white"
                  >
                    Read another PDF
                  </button>
                </div>
              )}
              {result?.summary && (
                <p className="mt-3 line-clamp-3 text-sm leading-5 text-white/65">
                  {result.summary}
                </p>
              )}
              {result?.notes && result.notes.length > 0 && (
                <div className="mt-4 border-t border-white/8 pt-4">
                  <p className="text-xs font-medium text-white/40">Notes</p>
                  <ul className="mt-2 space-y-2">
                    {result.notes.map((note) => (
                      <li
                        key={note}
                        className="flex gap-2 text-sm leading-5 text-white/65"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                        {note}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {result?.questions && result.questions.length > 0 && (
                <div className="mt-4 border-t border-white/8 pt-4">
                  <p className="text-xs font-medium text-white/40">
                    Revision questions
                  </p>
                  <ol className="mt-2 space-y-2">
                    {result.questions.map((question, index) => (
                      <li
                        key={question}
                        className="flex gap-2 text-sm leading-5 text-white/65"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-300/10 text-[10px] text-violet-200">
                          {index + 1}
                        </span>
                        {question}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {result?.sourceIntelligence && (
                <SourceLinksPanel intelligence={result.sourceIntelligence} />
              )}
              {result?.claimGrounding && (
                <ClaimGroundingPanel grounding={result.claimGrounding} />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function NeuralOrb({
  status,
  completedStages = 0,
}: {
  status: EngineStatus;
  completedStages?: number;
}) {
  const active = status === "reading" || status === "processing";
  return (
    <motion.div
      animate={
        active
          ? {
              scale: [1, 1.055, 1],
              boxShadow: [
                "0 0 20px rgba(167,139,250,.16)",
                "0 0 30px rgba(103,232,249,.24)",
                "0 0 20px rgba(167,139,250,.16)",
              ],
            }
          : status === "complete"
            ? {
                scale: [0.92, 1.05, 1],
                boxShadow: "0 0 26px rgba(103,232,249,.18)",
              }
            : { scale: 1, boxShadow: "0 0 14px rgba(167,139,250,.1)" }
      }
      transition={
        active
          ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
          : { duration: 0.5, ease: "easeOut" }
      }
      className="relative flex h-12 w-12 items-center justify-center rounded-full border border-violet-200/30 bg-[radial-gradient(circle_at_35%_28%,rgba(207,250,254,0.82),rgba(125,211,252,0.34)_18%,rgba(167,139,250,0.42)_52%,rgba(76,29,149,0.30)_72%,transparent_73%)] shadow-[inset_0_1px_8px_rgba(255,255,255,0.38)]"
    >
      <span className="absolute inset-[5px] rounded-full border border-white/10" />
      {status === "complete" ? (
        <Check className="h-5 w-5 text-white drop-shadow-[0_0_8px_rgba(103,232,249,0.8)]" />
      ) : (
        <span className="h-2 w-2 rounded-full bg-white/80 shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
      )}
      {active && (
        <>
          <motion.span
            key={`sparkle-a-${completedStages}`}
            initial={{ scale: 0, opacity: 0 }}
            animate={{
              x: [0, 8, 12],
              y: [0, -7, -12],
              scale: [0, 1, 0],
              opacity: [0, 0.9, 0],
            }}
            transition={{ duration: 1.1, repeat: completedStages > 0 ? 1 : Infinity, repeatDelay: 2.4 }}
            className="absolute right-0 top-1 h-1.5 w-1.5 rounded-full bg-cyan-100"
          />
          <motion.span
            key={`sparkle-b-${completedStages}`}
            initial={{ scale: 0, opacity: 0 }}
            animate={{
              x: [0, -7, -10],
              y: [0, 5, 9],
              scale: [0, 0.9, 0],
              opacity: [0, 0.8, 0],
            }}
            transition={{ duration: 1.3, repeat: completedStages > 0 ? 1 : Infinity, repeatDelay: 2.8 }}
            className="absolute bottom-1 left-0 h-1 w-1 rounded-full bg-violet-100"
          />
        </>
      )}
    </motion.div>
  );
}

function StageList({
  activeStage,
  completedStages,
}: {
  activeStage: number;
  completedStages: number[];
}) {
  return (
    <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
      {stages.map((stage, index) => {
        const complete = completedStages.includes(index);
        const active = index === activeStage && !complete;

        return (
          <div
            key={stage}
            className={`flex min-h-8 items-center gap-2 rounded-lg px-2 py-1 text-[11px] transition-colors sm:text-xs ${
              active
                ? "border border-violet-300/25 bg-violet-300/[0.12] font-semibold text-white shadow-[0_0_14px_rgba(167,139,250,0.08)]"
                : complete
                  ? "text-white/55"
                  : "text-white/30"
            }`}
          >
            <div
              className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                complete
                  ? "border-cyan-300/25 bg-cyan-300/10"
                  : active
                    ? "border-violet-300/30 bg-violet-300/10"
                    : "border-white/8"
              }`}
            >
              {complete ? (
                <motion.span
                  key={`complete-${index}`}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="relative"
                >
                  <Check className="h-3 w-3 text-cyan-200" />
                  <motion.span
                    initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                    animate={{ scale: [0, 1, 0], x: 7, y: -7, opacity: [0, 1, 0] }}
                    transition={{ duration: 0.8 }}
                    className="absolute -right-1 -top-1 h-1 w-1 rounded-full bg-cyan-100"
                  />
                  <motion.span
                    initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                    animate={{ scale: [0, 0.8, 0], x: -6, y: 5, opacity: [0, 0.9, 0] }}
                    transition={{ duration: 0.7, delay: 0.08 }}
                    className="absolute -bottom-1 -left-1 h-0.5 w-0.5 rounded-full bg-violet-100"
                  />
                </motion.span>
              ) : active ? (
                <motion.span
                  animate={{ scale: [0.7, 1, 0.7], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.4, repeat: Infinity }}
                  className="h-1.5 w-1.5 rounded-full bg-violet-200"
                />
              ) : (
                <span className="h-1 w-1 rounded-full bg-white/15" />
              )}
            </div>
            {stage}
          </div>
        );
      })}
    </div>
  );
}

function statusMessage(
  status: EngineStatus,
  activeStage: number,
  documentOnly = false,
) {
  if (status === "reading") return "Preparing your source";
  if (status === "processing") return stages[activeStage];
  if (status === "complete")
    return documentOnly ? "Document read" : "Study pack ready";
  if (status === "cancelled") return "Stopped safely";
  return "A little help is needed";
}

function readFileWithProgress(
  file: File,
  onProgress: (progress: number) => void,
  signal: AbortSignal,
) {
  return new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();

    reader.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(new Error("We couldn't read this file."));
    reader.onabort = () => reject(new DOMException("Cancelled", "AbortError"));

    const abort = () => reader.abort();
    signal.addEventListener("abort", abort, { once: true });
    reader.onloadend = () =>
      signal.removeEventListener("abort", abort);

    reader.readAsArrayBuffer(file);
  });
}

async function readErrorMessage(response: Response) {
  try {
    const data = await response.json();
    if (typeof data.error === "string") return data.error;
  } catch {
    // Fall through to a friendly HTTP error.
  }
  if (response.status === 413) {
    return `This file is too large. The limit is ${MAX_PDF_LABEL} for now.`;
  }
  return `Processing is unavailable (HTTP ${response.status}).`;
}

async function consumeServerEvents(
  response: Response,
  onStage: (event: { stage: number; status?: string }) => void,
  onComplete: (result: NeuralEngineResult) => void,
) {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const data = await response.json();
    onComplete(normalizeResult(data));
    return;
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error("The processing stream was closed.");
  const decoder = new TextDecoder();
  let buffer = "";
  let completed = false;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() || "";
    for (const block of blocks) {
      const event = parseServerEvent(block);
      if (!event) continue;
      if (event.type === "stage") onStage(event.data);
      if (event.type === "error") {
        throw new Error(
          typeof event.data.message === "string"
            ? event.data.message
            : "Processing failed.",
        );
      }
      if (event.type === "complete") {
        completed = true;
        onComplete(normalizeResult(event.data));
      }
    }
  }

  if (!completed) {
    throw new Error(
      "The connection closed before your study pack was ready. Please try again.",
    );
  }
}

function parseServerEvent(block: string) {
  let type = "message";
  let data = "";
  for (const line of block.split("\n")) {
    if (line.startsWith("event:")) type = line.slice(6).trim();
    if (line.startsWith("data:")) data += line.slice(5).trim();
  }
  if (!data) return null;
  try {
    return { type, data: JSON.parse(data) };
  } catch {
    return null;
  }
}

function parseExtraction(value: unknown): NeuralEngineExtraction | undefined {
  if (!value || typeof value !== "object") return undefined;
  const v = value as Record<string, unknown>;
  if (
    typeof v.pages !== "number" ||
    typeof v.words !== "number" ||
    typeof v.preview !== "string"
  ) {
    return undefined;
  }
  const pageCount = v.pages;
  const pageTexts = Array.isArray(v.pageTexts)
    ? v.pageTexts.slice(0, 300).flatMap((rawPage) => {
        if (!rawPage || typeof rawPage !== "object") return [];
        const page = rawPage as Record<string, unknown>;
        if (
          !Number.isSafeInteger(page.pageNumber) ||
          (page.pageNumber as number) < 1 ||
          (page.pageNumber as number) > pageCount ||
          typeof page.text !== "string" ||
          page.text.length > 4_000 ||
          typeof page.truncated !== "boolean"
        ) return [];
        return [{
          pageNumber: page.pageNumber as number,
          text: page.text,
          truncated: page.truncated,
        }];
      })
    : undefined;
  const totalPageTextChars = pageTexts?.reduce(
    (total, page) => total + page.text.length,
    0,
  ) ?? 0;

  return {
    pages: v.pages,
    words: v.words,
    preview: v.preview,
    truncated: v.truncated === true,
    ...(pageTexts && totalPageTextChars <= 100_000 ? { pageTexts } : {}),
  };
}

function parseClaimGrounding(value: unknown): NeuralClaimGrounding | undefined {
  if (!value || typeof value !== "object") return undefined;
  const data = value as Record<string, unknown>;
  if (
    data.method !== "exact_claim_and_quote_link_with_lexical_screen" ||
    typeof data.claimCount !== "number" ||
    typeof data.linkedClaimCount !== "number" ||
    typeof data.reviewClaimCount !== "number" ||
    typeof data.limitation !== "string" ||
    !Array.isArray(data.links)
  ) return undefined;

  const links: NeuralClaimGroundingLink[] = [];
  for (const rawLink of data.links) {
    if (!rawLink || typeof rawLink !== "object") continue;
    const link = rawLink as Record<string, unknown>;
    if (
      (link.targetType !== "summary" && link.targetType !== "note") ||
      typeof link.targetIndex !== "number" ||
      typeof link.claimText !== "string" ||
      (link.status !== "evidence_attached" && link.status !== "unlinked") ||
      typeof link.claimPresentInOutput !== "boolean" ||
      typeof link.lexicalOverlap !== "number" ||
      !Array.isArray(link.reviewFlags) ||
      !link.reviewFlags.every((flag) => typeof flag === "string") ||
      !Array.isArray(link.references)
    ) continue;
    const references = link.references.flatMap((rawReference) => {
      if (!rawReference || typeof rawReference !== "object") return [];
      const reference = rawReference as Record<string, unknown>;
      if (
        typeof reference.sourceId !== "string" ||
        typeof reference.start !== "number" ||
        typeof reference.end !== "number" ||
        typeof reference.quote !== "string" ||
        !Array.isArray(reference.pageNumbers) ||
        !reference.pageNumbers.every((page) => Number.isInteger(page) && page > 0)
      ) return [];
      return [{
        sourceId: reference.sourceId,
        start: reference.start,
        end: reference.end,
        quote: reference.quote,
        pageNumbers: reference.pageNumbers,
      }];
    });
    links.push({
      targetType: link.targetType,
      targetIndex: link.targetIndex,
      claimText: link.claimText,
      status: link.status,
      claimPresentInOutput: link.claimPresentInOutput,
      lexicalOverlap: link.lexicalOverlap,
      reviewFlags: link.reviewFlags,
      references,
    });
  }

  return {
    method: "exact_claim_and_quote_link_with_lexical_screen",
    claimCount: data.claimCount,
    linkedClaimCount: data.linkedClaimCount,
    reviewClaimCount: data.reviewClaimCount,
    links,
    limitation: data.limitation,
  };
}

function parseSourceIntelligence(value: unknown): NeuralSourceIntelligence | undefined {
  if (!value || typeof value !== "object") return undefined;
  const data = value as Record<string, unknown>;
  if (
    data.method !== "exact_text_match" ||
    typeof data.sourceLength !== "number" ||
    typeof data.pageCount !== "number" ||
    typeof data.invalidEvidenceCount !== "number" ||
    typeof data.limitation !== "string" ||
    !Array.isArray(data.links)
  ) return undefined;

  const links: NeuralSourceLink[] = [];
  for (const rawLink of data.links) {
    if (!rawLink || typeof rawLink !== "object") continue;
    const link = rawLink as Record<string, unknown>;
    if (
      (link.targetType !== "summary" && link.targetType !== "note" && link.targetType !== "question") ||
      typeof link.targetIndex !== "number" ||
      (link.status !== "linked" && link.status !== "unlinked") ||
      !Array.isArray(link.references)
    ) continue;
    const references = link.references.flatMap((rawReference) => {
      if (!rawReference || typeof rawReference !== "object") return [];
      const reference = rawReference as Record<string, unknown>;
      if (
        typeof reference.sourceId !== "string" ||
        typeof reference.start !== "number" ||
        typeof reference.end !== "number" ||
        typeof reference.quote !== "string" ||
        !Array.isArray(reference.pageNumbers) ||
        !reference.pageNumbers.every((page) => Number.isInteger(page) && page > 0)
      ) return [];
      return [{
        sourceId: reference.sourceId,
        start: reference.start,
        end: reference.end,
        quote: reference.quote,
        pageNumbers: reference.pageNumbers,
      }];
    });
    links.push({
      targetType: link.targetType,
      targetIndex: link.targetIndex,
      status: link.status,
      references,
    });
  }

  return {
    method: "exact_text_match",
    sourceLength: data.sourceLength,
    pageCount: data.pageCount,
    invalidEvidenceCount: data.invalidEvidenceCount,
    limitation: data.limitation,
    links,
  };
}

function SourceLinksPanel({ intelligence }: { intelligence: NeuralSourceIntelligence }) {
  const targetLabel = (link: NeuralSourceLink) =>
    link.targetType === "summary"
      ? "Summary"
      : link.targetType === "note"
        ? `Note ${link.targetIndex + 1}`
        : `Question ${link.targetIndex + 1}`;

  return (
    <section className="mt-4 border-t border-white/8 pt-4" aria-label="Source links">
      <p className="text-xs font-medium text-white/45">Source links</p>
      <p className="mt-1 text-[11px] leading-5 text-white/40">
        Exact text matches from your PDF, with original page numbers. A match does not by itself prove a generated statement is fully accurate.
      </p>
      <ul className="mt-3 space-y-3">
        {intelligence.links.map((link) => (
          <li key={`${link.targetType}-${link.targetIndex}`} className="rounded-xl border border-white/8 bg-black/20 p-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-white/75">{targetLabel(link)}</span>
              <span className={`text-[10px] font-medium ${link.status === "linked" ? "text-cyan-200" : "text-amber-200"}`}>
                {link.status === "linked" ? "Exact text found" : "No exact quote found"}
              </span>
            </div>
            {link.references.length > 0 && (
              <ul className="mt-2 space-y-2">
                {link.references.map((reference) => (
                  <li key={reference.sourceId} className="border-l-2 border-cyan-300/35 pl-3">
                    <p className="text-xs leading-5 text-white/70">“{reference.quote}”</p>
                    <p className="mt-1 text-[10px] text-white/35">
                      {reference.pageNumbers.length > 0
                        ? `PDF page${reference.pageNumbers.length > 1 ? "s" : ""} ${reference.pageNumbers.join(", ")}`
                        : "Page unavailable"}
                      {" · "}Extracted-text positions {reference.start}–{reference.end}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      {intelligence.invalidEvidenceCount > 0 && (
        <p className="mt-3 text-[11px] text-amber-200/80">
          {intelligence.invalidEvidenceCount} quotation(s) could not be verified and were not linked.
        </p>
      )}
      <p className="mt-3 text-[10px] leading-4 text-white/30">
        {intelligence.pageCount} PDF page(s) indexed. {intelligence.limitation}
      </p>
    </section>
  );
}

function ClaimGroundingPanel({ grounding }: { grounding: NeuralClaimGrounding }) {
  const targetLabel = (link: NeuralClaimGroundingLink) =>
    link.targetType === "summary" ? "Summary" : `Note ${link.targetIndex + 1}`;

  return (
    <section className="mt-4 border-t border-white/8 pt-4" aria-label="Claim evidence checks">
      <p className="text-xs font-medium text-white/45">Claim-level evidence checks</p>
      <p className="mt-1 text-[11px] leading-5 text-white/40">
        Each listed claim is checked against its generated item and an exact PDF quotation. This is not a factuality verdict.
      </p>
      <div className="mt-2 flex flex-wrap gap-2 text-[10px]">
        <span className="rounded-full bg-cyan-300/10 px-2 py-1 text-cyan-200">
          {grounding.linkedClaimCount} with evidence attached
        </span>
        <span className="rounded-full bg-amber-300/10 px-2 py-1 text-amber-200">
          {grounding.reviewClaimCount} flagged for review
        </span>
      </div>
      <ul className="mt-3 space-y-3">
        {grounding.links.map((link, index) => (
          <li key={`${link.targetType}-${link.targetIndex}-${index}`} className="rounded-xl border border-white/8 bg-black/20 p-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[10px] font-medium text-white/40">{targetLabel(link)}</span>
              <span className={`text-[10px] font-medium ${link.status === "evidence_attached" ? "text-cyan-200" : "text-amber-200"}`}>
                {link.status === "evidence_attached" ? "Evidence attached" : "Unlinked"}
              </span>
            </div>
            <p className="mt-2 text-xs leading-5 text-white/80">{link.claimText}</p>
            <p className="mt-1 text-[10px] text-white/40">
              Key-term overlap: {Math.round(link.lexicalOverlap * 100)}% · review signal only
            </p>
            {link.references.map((reference) => (
              <div key={reference.sourceId} className="mt-2 border-l-2 border-cyan-300/35 pl-3">
                <p className="text-xs leading-5 text-white/65">“{reference.quote}”</p>
                <p className="mt-1 text-[10px] text-white/35">
                  {reference.pageNumbers.length > 0
                    ? `PDF page${reference.pageNumbers.length > 1 ? "s" : ""} ${reference.pageNumbers.join(", ")}`
                    : "Page unavailable"}
                </p>
              </div>
            ))}
            {link.reviewFlags.length > 0 && (
              <p className="mt-2 text-[10px] leading-4 text-amber-200/80">
                Review: {link.reviewFlags.map((flag) => flag.replaceAll("_", " ")).join("; ")}
              </p>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[10px] leading-4 text-white/30">{grounding.limitation}</p>
    </section>
  );
}

function normalizeResult(data: Record<string, unknown>): NeuralEngineResult {
  return {
    title: typeof data.title === "string" ? data.title : undefined,
    extraction: parseExtraction(data.extraction),
    sourceIntelligence: parseSourceIntelligence(data.sourceIntelligence),
    claimGrounding: parseClaimGrounding(data.claimGrounding),
    summary: typeof data.summary === "string" ? data.summary : undefined,
    notes: Array.isArray(data.notes)
      ? data.notes.filter((note): note is string => typeof note === "string")
      : undefined,
    questions: Array.isArray(data.questions)
      ? data.questions.filter(
          (question): question is string => typeof question === "string",
        )
      : undefined,
    warning: typeof data.warning === "string" ? data.warning : undefined,
  };
}

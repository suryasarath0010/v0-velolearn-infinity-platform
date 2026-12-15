"use client";

import { useCallback, useRef, useState } from "react";
import { FileText, Mic, Upload, Video, Youtube } from "lucide-react";
import {
  NeuralEngine,
  type NeuralEngineResult,
  type NeuralSubmission,
} from "@/components/intro/neural-engine";
import {
  learningLibraryKey,
  saveLearningLibraryItem,
} from "@/lib/learning-library";
import { MAX_PDF_BYTES, MAX_PDF_LABEL } from "@/lib/neural-engine/limits";
import { learningActivityKey, recordLearningActivity } from "@/lib/learning-activity";

const comingSoon = [
  { icon: Youtube, label: "YouTube link" },
  { icon: Video, label: "Video file" },
  { icon: Mic, label: "Audio or voice" },
];

function validate(file: File): string | null {
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return "Please choose a PDF file. Other file types aren't supported yet.";
  if (file.size === 0) return "That file is empty. Please choose a different PDF.";
  if (file.size > MAX_PDF_BYTES)
    return `That file is too large. The limit is ${MAX_PDF_LABEL} for now.`;
  return null;
}

export function SourcesPanel({ userId }: { userId?: string | null }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submission, setSubmission] = useState<NeuralSubmission | null>(null);
  const [dragging, setDragging] = useState(false);
  const [saveError, setSaveError] = useState("");

  function choose(candidate: File | undefined) {
    if (!candidate) return;
    const problem = validate(candidate);
    setError(problem);
    setFile(problem ? null : candidate);
  }

  function reset() {
    setSubmission(null);
    setFile(null);
    setError(null);
    setSaveError("");
    if (inputRef.current) inputRef.current.value = "";
  }

  const saveResult = useCallback((result: NeuralEngineResult) => {
    if (!result.extraction) return;
    const saved = saveLearningLibraryItem(learningLibraryKey(userId), {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title:
        result.title ||
        (submission?.file?.name
          ? submission.file.name.replace(/\.pdf$/i, "")
          : "Untitled source"),
      createdAt: Date.now(),
      pages: result.extraction.pages,
      words: result.extraction.words,
      preview: result.extraction.preview,
      truncated: result.extraction.truncated,
      pageTexts: result.extraction.pageTexts,
      currentPage: 1,
      pageNotes: [],
    });
    if (saved) {
      recordLearningActivity(learningActivityKey(userId), "source_saved");
    }
    setSaveError(
      saved
        ? ""
        : "We read your PDF, but could not save its preview in this browser. Check available browser storage and try again.",
    );
  }, [submission, userId]);

  if (submission) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
        {saveError && (
          <p role="alert" data-testid="library-save-error" className="mb-3 rounded-xl border border-amber-200/20 bg-amber-200/5 p-3 text-sm text-amber-100">
            {saveError}
          </p>
        )}
        <NeuralEngine
          submission={submission}
          onClose={reset}
          onRetry={reset}
          onComplete={saveResult}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Sources</h2>
        <p className="mt-1 text-sm text-white/50">
          Add something you want to learn from. Today VeloLearn can read the text
          of a PDF. VeloLearn doesn&apos;t save your file.
        </p>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          choose(e.dataTransfer.files?.[0]);
        }}
        className={`rounded-2xl border border-dashed p-6 text-center transition-colors sm:p-10 ${
          dragging ? "border-cyan-400/60 bg-cyan-400/5" : "border-white/15 bg-white/[0.03]"
        }`}
      >
        <Upload className="mx-auto h-8 w-8 text-cyan-300" />
        <p className="mt-3 text-sm font-medium text-white">Choose a PDF to read</p>
        <p className="mt-1 text-xs text-white/45">
          PDF only · up to {MAX_PDF_LABEL} · it needs selectable text (scans aren&apos;t supported yet)
        </p>
        <input
          ref={inputRef}
          id="pdf-input"
          data-testid="pdf-input"
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={(e) => choose(e.target.files?.[0])}
        />
        <label
          htmlFor="pdf-input"
          className="mt-4 inline-flex cursor-pointer items-center rounded-full border border-white/15 px-5 py-2 text-sm font-medium text-white/85 transition-colors hover:border-cyan-300/40 hover:text-white focus-within:ring-2 focus-within:ring-cyan-400"
        >
          Browse files
        </label>

        {file && (
          <p data-testid="selected-file" className="mt-4 flex items-center justify-center gap-2 text-sm text-white/80">
            <FileText className="h-4 w-4 text-cyan-300" />
            <span className="truncate">{file.name}</span>
            <span className="text-white/40">({(file.size / 1024).toFixed(0)} KB)</span>
          </p>
        )}
        {error && (
          <p role="alert" data-testid="source-error" className="mt-4 text-sm text-red-300">
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={!file}
          onClick={() => file && setSubmission({ source: "pdf", file })}
          className="mt-5 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 px-6 py-2.5 text-sm font-semibold text-black transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
        >
          Read this PDF
        </button>
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-white/35">
          Coming soon
        </p>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          {comingSoon.map((item) => (
            <div
              key={item.label}
              aria-disabled="true"
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-white/40"
            >
              <item.icon className="h-5 w-5" />
              <span className="text-sm">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
        <p className="text-sm font-medium text-white/80">Recent sources</p>
        <p className="mt-1 text-sm text-white/40">
          Read a PDF to add its extracted text preview to the Learning Library.
          Files and previews stay in this browser and are not uploaded or synced.
        </p>
      </div>
    </div>
  );
}

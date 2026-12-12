"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  FileText,
  Link2,
  Mic,
  Sparkles,
  Upload,
  Video,
  Youtube,
} from "lucide-react";
import {
  NeuralEngine,
  type NeuralSubmission,
} from "@/components/intro/neural-engine";
import { MAX_PDF_BYTES, MAX_PDF_LABEL } from "@/lib/neural-engine/limits";

const sources = [
  {
    id: "pdf",
    available: true,
    icon: FileText,
    label: "PDF / Documents",
    description: "A whole document, made clear",
    accent: "text-sky-300",
    accentBorder: "border-sky-300/35",
    accentBg: "bg-sky-300/10",
    accentGlow: "shadow-sky-300/10",
  },
  {
    id: "video",
    available: false,
    icon: Video,
    label: "Video",
    description: "A lecture, ready to unpack",
    accent: "text-blue-300",
    accentBorder: "border-blue-300/35",
    accentBg: "bg-blue-300/10",
    accentGlow: "shadow-blue-300/10",
  },
  {
    id: "youtube",
    available: false,
    icon: Youtube,
    label: "YouTube",
    description: "Just paste the video link",
    accent: "text-violet-300",
    accentBorder: "border-violet-300/35",
    accentBg: "bg-violet-300/10",
    accentGlow: "shadow-violet-300/10",
  },
  {
    id: "mic",
    available: false,
    icon: Mic,
    label: "Audio / Recordings",
    description: "Turn a voice memo into notes",
    accent: "text-fuchsia-300",
    accentBorder: "border-fuchsia-300/35",
    accentBg: "bg-fuchsia-300/10",
    accentGlow: "shadow-fuchsia-300/10",
  },
];

export function HeroIntro({
  onEngineVisibilityChange,
}: {
  onEngineVisibilityChange?: (visible: boolean) => void;
}) {
  const [activeSource, setActiveSource] = useState("pdf");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [submission, setSubmission] = useState<NeuralSubmission | null>(null);
  const [submissionAttempt, setSubmissionAttempt] = useState(0);
  const [validationError, setValidationError] = useState("");
  const [engineIsVisible, setEngineIsVisible] = useState(false);

  const activeSourceDetails =
    sources.find((source) => source.id === activeSource) ?? sources[0];

  function selectSource(sourceId: string) {
    setActiveSource(sourceId);
    setSelectedFile(null);
    setYoutubeUrl("");
    setSubmission(null);
    setValidationError("");
  }

  function submitSource() {
    setValidationError("");

    const chosenSource = sources.find((source) => source.id === activeSource);
    if (chosenSource && !chosenSource.available) {
      setValidationError(
        `${chosenSource.label} isn't available yet. PDF documents work today.`,
      );
      return;
    }

    if (activeSource === "youtube") {
      try {
        const url = new URL(youtubeUrl);
        if (!["http:", "https:"].includes(url.protocol)) throw new Error();
        if (!/(youtube\.com|youtu\.be)$/i.test(url.hostname.replace(/^www\./, ""))) {
          throw new Error();
        }
      } catch {
        setValidationError("Please enter a valid YouTube URL.");
        return;
      }
      setSubmission({
        source: "youtube",
        youtubeUrl,
      });
      setEngineIsVisible(true);
      setSubmissionAttempt((attempt) => attempt + 1);
      return;
    }

    if (!selectedFile) {
      setValidationError(
        activeSource === "pdf"
          ? "Choose a PDF before starting."
          : activeSource === "video"
            ? "Choose a video before starting."
            : "Choose an audio recording before starting.",
      );
      return;
    }

    if (activeSource === "pdf" && selectedFile.size > MAX_PDF_BYTES) {
      setValidationError(
        `This PDF is too large. The limit is ${MAX_PDF_LABEL} for now.`,
      );
      return;
    }

    setSubmission({
      source: activeSource as NeuralSubmission["source"],
      file: selectedFile,
    });
    setEngineIsVisible(true);
    setSubmissionAttempt((attempt) => attempt + 1);
  }

  return (
    <section
      className={`relative flex flex-col items-center justify-center px-6 transition-[min-height,padding] duration-500 ${
        engineIsVisible
          ? "min-h-[68vh] py-10 md:min-h-[72vh]"
          : "min-h-[90vh] py-20"
      }`}
    >
      {/* Main Heading */}
      <AnimatePresence>
        {!engineIsVisible && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="mx-auto max-w-4xl text-balance text-5xl font-black tracking-tight text-white md:text-7xl lg:text-8xl">
              Never write notes{" "}
              <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
                alone again.
              </span>
            </h1>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sub-heading */}
      <AnimatePresence>
        {!engineIsVisible && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-pretty text-center text-lg text-white/60 md:text-xl"
          >
            VeloLearn is an AI learning companion that helps you understand,
            organise and revise what you learn. Start with a PDF today, with
            video, YouTube and audio on the way.
          </motion.p>
        )}
      </AnimatePresence>

      {/* Source Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className={`w-full max-w-3xl ${engineIsVisible ? "mt-0" : "mt-12"}`}
      >
        {!engineIsVisible && (
        <div className="rounded-[28px] border border-violet-200/10 bg-black/30 p-3 shadow-2xl shadow-violet-950/10 backdrop-blur-xl md:p-4">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
            {sources.map((source) => (
              <button
                key={source.id}
                type="button"
                aria-pressed={activeSource === source.id}
                onClick={() => selectSource(source.id)}
                className={`group relative flex min-h-32 flex-col items-start overflow-hidden rounded-2xl border p-4 text-left transition-all duration-300 md:min-h-36 ${
                  activeSource === source.id
                    ? `${source.accentBorder} ${source.accentBg} shadow-lg ${source.accentGlow} -translate-y-1`
                    : "border-white/8 bg-white/[0.025] hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.055]"
                }`}
              >
                {activeSource === source.id && (
                  <motion.div
                    layoutId="activeSource"
                    className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent"
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                  />
                )}
                <div className="relative z-10 flex w-full items-start justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105 ${
                      activeSource === source.id
                        ? `${source.accentBorder} ${source.accentBg} ${source.accent}`
                        : "border-white/10 bg-white/5 text-white/55"
                    }`}
                  >
                    <source.icon className="h-5 w-5" />
                  </div>
                  {activeSource === source.id && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className={`flex h-5 w-5 items-center justify-center rounded-full ${source.accentBg} ${source.accent}`}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </motion.span>
                  )}
                </div>
                <div className="relative z-10 mt-auto pt-4">
                  <span
                    className={`block text-sm font-bold md:text-base ${
                      activeSource === source.id ? "text-white" : "text-white/75"
                    }`}
                  >
                    {source.label}
                  </span>
                  <span
                    className={`mt-1 block text-xs leading-4 ${
                      activeSource === source.id
                        ? "text-white/55"
                        : "text-white/35"
                    }`}
                  >
                    {source.description}
                  </span>
                  {!source.available && (
                    <span className="mt-2 inline-block rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white/45">
                      Coming soon
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSource}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="mt-3"
            >
              {activeSource === "youtube" ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-3">
                  <label
                    htmlFor="youtube-url"
                    className="mb-2 block text-xs font-medium text-white/55"
                  >
                    YouTube URL
                  </label>
                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/30 px-3 transition-colors focus-within:border-rose-400/40">
                    <Link2 className="h-4 w-4 shrink-0 text-rose-400" />
                    <input
                      id="youtube-url"
                      type="url"
                      value={youtubeUrl}
                      onChange={(event) => setYoutubeUrl(event.target.value)}
                      placeholder="https://youtube.com/watch?v=..."
                      className="h-12 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/25"
                    />
                  </div>
                </div>
              ) : (
                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-3 transition-colors hover:border-white/20 hover:bg-white/[0.055]">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${activeSourceDetails.accentBorder} ${activeSourceDetails.accentBg} ${activeSourceDetails.accent}`}
                  >
                    <Upload className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-white/85">
                      {selectedFile?.name ||
                        (activeSource === "pdf"
                          ? "Choose a PDF document"
                          : activeSource === "video"
                            ? "Choose a video file"
                            : "Choose an audio recording")}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-white/35">
                      {selectedFile
                        ? "Selected on this device"
                        : "Choose a file from this device"}
                    </span>
                  </div>
                  <input
                    type="file"
                    accept={
                      activeSource === "pdf"
                        ? ".pdf,application/pdf"
                        : activeSource === "video"
                          ? "video/*"
                          : "audio/*"
                    }
                    className="sr-only"
                    onChange={(event) =>
                      setSelectedFile(event.target.files?.[0] ?? null)
                    }
                  />
                </label>
              )}
            </motion.div>
          </AnimatePresence>

          {validationError && (
            <p className="mt-3 px-1 text-xs text-rose-300" role="alert">
              {validationError}
            </p>
          )}

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.985 }}
            onClick={submitSource}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-400/20 via-blue-400/20 to-cyan-300/20 text-sm font-semibold text-violet-50 ring-1 ring-inset ring-violet-200/15 transition-colors hover:from-violet-400/25 hover:via-blue-400/25 hover:to-cyan-300/25"
          >
            <Sparkles className="h-4 w-4 text-cyan-200" />
            Start with Neural Engine
          </motion.button>
        </div>
        )}

        <AnimatePresence>
          {submission && (
            <NeuralEngine
              key={`${submission.source}-${submissionAttempt}-${submission.file?.name ?? submission.youtubeUrl}`}
              submission={submission}
              onStatusChange={setEngineIsVisible}
              onProcessingChange={onEngineVisibilityChange}
              onClose={() => {
                setSubmission(null);
                setEngineIsVisible(false);
                onEngineVisibilityChange?.(false);
              }}
              onRetry={() => setSubmissionAttempt((attempt) => attempt + 1)}
            />
          )}
        </AnimatePresence>
      </motion.div>

      {/* CTA Button */}
      <AnimatePresence>
        {!engineIsVisible && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="mt-8"
          >
            <Link
              href="/signup"
              className="group relative inline-flex overflow-hidden rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 px-10 py-4 text-lg font-bold text-white shadow-lg shadow-cyan-500/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-cyan-500/30"
            >
              <span className="relative z-10">Sign Up - It&apos;s Free</span>
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-500"
                initial={{ scale: 0, opacity: 0 }}
                whileHover={{ scale: 1.5, opacity: 0.3 }}
                transition={{ duration: 0.4 }}
              />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle down arrow */}
      <AnimatePresence>
        {!engineIsVisible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, y: [0, 8, 0] }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { delay: 1.2 },
              y: { repeat: Infinity, duration: 2, ease: "easeInOut" },
            }}
            className="absolute bottom-10 text-white/30"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
              />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

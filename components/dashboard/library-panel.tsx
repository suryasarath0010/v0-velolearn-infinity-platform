"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { BookOpen, ChevronDown, FileText, Trash2 } from "lucide-react";
import {
  learningLibraryKey,
  readLearningLibrary,
  removeLearningLibraryItem,
  subscribeToLearningLibrary,
  type LearningLibraryItem,
} from "@/lib/learning-library";
import { learningActivityKey, recordLearningActivity } from "@/lib/learning-activity";

type ReadingSession = { itemId: string; startedAt: number | null; elapsedMs: number; running: boolean };

function formatDuration(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0
    ? [hours, String(minutes).padStart(2, "0"), String(seconds).padStart(2, "0")].join(":")
    : [minutes, String(seconds).padStart(2, "0")].join(":");
}


export function LibraryPanel({ userId }: { userId?: string | null }) {
  const storageKey = learningLibraryKey(userId);
  const items = useSyncExternalStore(
    subscribeToLearningLibrary,
    () => JSON.stringify(readLearningLibrary(storageKey)),
    () => "[]",
  );
  const parsedItems = JSON.parse(items) as LearningLibraryItem[];
  const [openId, setOpenId] = useState<string | null>(null);
  const [storageError, setStorageError] = useState("");
  const [session, setSession] = useState<ReadingSession | null>(null);
  const [clockNow, setClockNow] = useState(Date.now());

  useEffect(() => {
    if (!session?.running) return;
    const timer = window.setInterval(() => setClockNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [session?.running, session?.startedAt]);

  function elapsedFor(current: ReadingSession): number {
    return current.elapsedMs + (current.running && current.startedAt !== null
      ? Math.max(0, clockNow - current.startedAt)
      : 0);
  }

  function startSession(itemId: string) {
    const now = Date.now();
    setClockNow(now);
    setSession({ itemId, startedAt: now, elapsedMs: 0, running: true });
  }

  function pauseSession() {
    if (!session?.running || session.startedAt === null) return;
    const now = Date.now();
    setClockNow(now);
    setSession({ ...session, startedAt: null, elapsedMs: session.elapsedMs + Math.max(0, now - session.startedAt), running: false });
  }

  function resumeSession() {
    if (!session || session.running) return;
    const now = Date.now();
    setClockNow(now);
    setSession({ ...session, startedAt: now, running: true });
  }

  function finishSession() {
    if (!session) return;
    const elapsedMs = session.elapsedMs + (session.running && session.startedAt !== null
      ? Math.max(0, Date.now() - session.startedAt)
      : 0);
    const durationSeconds = Math.min(28800, Math.floor(elapsedMs / 1000));
    if (durationSeconds > 0) {
      recordLearningActivity(learningActivityKey(userId), "reading_session_completed", Date.now(), durationSeconds);
    }
    setSession(null);
  }


  function remove(id: string) {
    const removed = removeLearningLibraryItem(storageKey, id);
    setStorageError(
      removed ? "" : "This browser couldn't update your library. Check its storage settings and try again.",
    );
    if (removed && openId === id) setOpenId(null);
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Learning Library</h2>
        <p className="mt-1 text-sm text-white/50">
          PDF text previews saved in this browser only. They are not synced to an account or another device.
        </p>
      </div>

      {storageError && (
        <p role="alert" className="rounded-xl border border-rose-300/20 bg-rose-300/5 p-3 text-sm text-rose-200">
          {storageError}
        </p>
      )}

      {parsedItems.length === 0 ? (
        <div
          data-testid="library-empty"
          className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-8 text-center"
        >
          <BookOpen className="mx-auto h-8 w-8 text-cyan-300/70" />
          <p className="mt-3 font-medium text-white">Your library is empty</p>
          <p className="mt-1 text-sm text-white/45">
            Read a PDF in Sources to save its extracted text preview here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {parsedItems.map((item) => {
            const open = openId === item.id;
            return (
              <article
                key={item.id}
                data-testid="library-item"
                className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
              >
                <div className="flex items-start gap-3 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/15 bg-cyan-300/[0.07]">
                    <FileText className="h-5 w-5 text-cyan-200" />
                  </div>
                  <button
                    type="button"
                    className="min-w-0 flex-1 text-left"
                    onClick={() => {
                      setOpenId(open ? null : item.id);
                      if (!open) recordLearningActivity(learningActivityKey(userId), "source_preview_opened");
                    }}
                    aria-expanded={open}
                  >
                    <span className="block truncate text-sm font-semibold text-white">{item.title}</span>
                    <span className="mt-1 block text-xs text-white/45">
                      {item.pages} {item.pages === 1 ? "page" : "pages"} · {item.words.toLocaleString()} words ·{" "}
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    aria-label={`Remove ${item.title}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/35 hover:bg-rose-400/10 hover:text-rose-200"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 text-white/35 transition-transform ${open ? "rotate-180" : ""}`}
                  />
                </div>
                {open && (
                  <div className="border-t border-white/8 px-4 py-4 space-y-4">
                    <section className="rounded-xl border border-cyan-300/15 bg-cyan-300/[0.04] p-4" aria-label="Reading session">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-white">Reading session</p>
                          <p className="mt-1 text-xs text-white/45">Track focused reading time for this preview. Only completed duration and date are saved.</p>
                        </div>
                        <p className="font-mono text-xl tabular-nums text-cyan-200" aria-live="off">
                          {session?.itemId === item.id ? formatDuration(elapsedFor(session)) : "00:00"}
                        </p>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {!session ? (
                          <button type="button" onClick={() => startSession(item.id)} className="rounded-full bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-200">
                            Start reading
                          </button>
                        ) : session.itemId !== item.id ? (
                          <p className="text-xs text-amber-200">A session is already {session.running ? "running" : "paused"} on another source. Finish or discard it there first.</p>
                        ) : (
                          <>
                            {session.running ? (
                              <button type="button" onClick={pauseSession} className="rounded-full border border-white/15 px-4 py-2 text-sm text-white hover:bg-white/10">Pause</button>
                            ) : (
                              <button type="button" onClick={resumeSession} className="rounded-full bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-200">Resume</button>
                            )}
                            <button type="button" onClick={finishSession} className="rounded-full border border-emerald-300/30 px-4 py-2 text-sm text-emerald-200 hover:bg-emerald-300/10">Finish session</button>
                            <button type="button" onClick={() => setSession(null)} className="rounded-full px-3 py-2 text-sm text-white/45 hover:text-white">Discard</button>
                          </>
                        )}
                      </div>
                    </section>
                    <p className="text-xs font-medium text-white/40">
                      Extracted text preview{item.truncated ? " (first part)" : ""}
                    </p>
                    <p className="mt-2 max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl border border-white/8 bg-black/30 p-3 text-xs leading-5 text-white/65">
                      {item.preview}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

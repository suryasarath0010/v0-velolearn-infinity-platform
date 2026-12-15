"use client";

import { useState, useSyncExternalStore } from "react";
import { BookOpen, ChevronDown, FileText, Trash2 } from "lucide-react";
import {
  learningLibraryKey,
  readLearningLibrary,
  removeLearningLibraryItem,
  subscribeToLearningLibrary,
  type LearningLibraryItem,
} from "@/lib/learning-library";
import { learningActivityKey, recordLearningActivity } from "@/lib/learning-activity";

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
                  <div className="border-t border-white/8 px-4 py-4">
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

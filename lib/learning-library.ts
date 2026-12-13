export const LEARNING_LIBRARY_BASE_KEY = "velolearn.learning-library.v1";
export const LEARNING_LIBRARY_CHANGE_EVENT = "velolearn:learning-library-change";

const MAX_LIBRARY_ITEMS = 50;
const MAX_TITLE_LENGTH = 120;
const MAX_PREVIEW_LENGTH = 2_000;

export interface LearningLibraryItem {
  id: string;
  title: string;
  createdAt: number;
  pages: number;
  words: number;
  preview: string;
  truncated: boolean;
}

export function learningLibraryKey(userId: string | null | undefined): string {
  return userId
    ? `${LEARNING_LIBRARY_BASE_KEY}:${userId}`
    : LEARNING_LIBRARY_BASE_KEY;
}

function isLearningLibraryItem(value: unknown): value is LearningLibraryItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    item.id.length > 0 &&
    item.id.length <= 128 &&
    typeof item.title === "string" &&
    item.title.length > 0 &&
    item.title.length <= MAX_TITLE_LENGTH &&
    typeof item.createdAt === "number" &&
    Number.isFinite(item.createdAt) &&
    item.createdAt >= 0 &&
    typeof item.pages === "number" &&
    Number.isSafeInteger(item.pages) &&
    item.pages >= 1 &&
    item.pages <= 300 &&
    typeof item.words === "number" &&
    Number.isSafeInteger(item.words) &&
    item.words >= 0 &&
    item.words <= 10_000_000 &&
    typeof item.preview === "string" &&
    item.preview.length <= MAX_PREVIEW_LENGTH &&
    typeof item.truncated === "boolean"
  );
}

function notifyLibraryChanged() {
  window.dispatchEvent(new Event(LEARNING_LIBRARY_CHANGE_EVENT));
}

export function subscribeToLearningLibrary(notify: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener("storage", notify);
  window.addEventListener(LEARNING_LIBRARY_CHANGE_EVENT, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(LEARNING_LIBRARY_CHANGE_EVENT, notify);
  };
}

export function readLearningLibrary(storageKey: string): LearningLibraryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isLearningLibraryItem).slice(0, MAX_LIBRARY_ITEMS);
  } catch {
    return [];
  }
}

export function saveLearningLibraryItem(
  storageKey: string,
  item: LearningLibraryItem,
): boolean {
  if (typeof window === "undefined") return false;
  const normalized: LearningLibraryItem = {
    ...item,
    title: item.title.trim().slice(0, MAX_TITLE_LENGTH),
    preview: item.preview.slice(0, MAX_PREVIEW_LENGTH),
  };
  if (!isLearningLibraryItem(normalized)) return false;

  try {
    const items = readLearningLibrary(storageKey);
    const next = [
      normalized,
      ...items.filter((existing) => existing.id !== normalized.id),
    ].slice(0, MAX_LIBRARY_ITEMS);
    window.localStorage.setItem(storageKey, JSON.stringify(next));
    notifyLibraryChanged();
    return true;
  } catch {
    return false;
  }
}

export function removeLearningLibraryItem(
  storageKey: string,
  id: string,
): boolean {
  if (typeof window === "undefined") return false;
  try {
    const next = readLearningLibrary(storageKey).filter((item) => item.id !== id);
    window.localStorage.setItem(storageKey, JSON.stringify(next));
    notifyLibraryChanged();
    return true;
  } catch {
    return false;
  }
}

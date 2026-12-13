export const LEARNING_LIBRARY_BASE_KEY = "velolearn.learning-library.v1";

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

export function readLearningLibrary(storageKey: string): LearningLibraryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is LearningLibraryItem =>
        typeof item === "object" &&
        item !== null &&
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        typeof item.createdAt === "number" &&
        typeof item.pages === "number" &&
        typeof item.words === "number" &&
        typeof item.preview === "string" &&
        typeof item.truncated === "boolean",
    );
  } catch {
    return [];
  }
}

export function saveLearningLibraryItem(
  storageKey: string,
  item: LearningLibraryItem,
): LearningLibraryItem[] {
  const items = readLearningLibrary(storageKey);
  const next = [item, ...items.filter((existing) => existing.id !== item.id)].slice(
    0,
    50,
  );
  window.localStorage.setItem(storageKey, JSON.stringify(next));
  window.dispatchEvent(new StorageEvent("storage", { key: storageKey }));
  return next;
}

export function removeLearningLibraryItem(
  storageKey: string,
  id: string,
): LearningLibraryItem[] {
  const next = readLearningLibrary(storageKey).filter((item) => item.id !== id);
  window.localStorage.setItem(storageKey, JSON.stringify(next));
  window.dispatchEvent(new StorageEvent("storage", { key: storageKey }));
  return next;
}

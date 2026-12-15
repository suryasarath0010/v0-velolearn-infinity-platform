export const LEARNING_ACTIVITY_BASE_KEY = "velolearn.learning-activity.v1";
export const LEARNING_ACTIVITY_CHANGE_EVENT = "velolearn:learning-activity-change";

export const LEARNING_ACTIVITY_TYPES = [
  "source_saved",
  "source_preview_opened",
  "chat_workspace_opened",
] as const;

export type LearningActivityType = (typeof LEARNING_ACTIVITY_TYPES)[number];

export interface LearningActivityEvent {
  type: LearningActivityType;
  occurredAt: number;
}

const MAX_EVENTS = 100;
const MAX_EVENT_AGE_MS = 365 * 24 * 60 * 60 * 1000;
const MAX_FUTURE_SKEW_MS = 5 * 60 * 1000;

type StorageLike = Pick<Storage, "getItem" | "setItem">;

export function learningActivityKey(userId: string | null | undefined): string {
  return userId
    ? `${LEARNING_ACTIVITY_BASE_KEY}:${userId}`
    : LEARNING_ACTIVITY_BASE_KEY;
}

function isActivityType(value: unknown): value is LearningActivityType {
  return typeof value === "string" &&
    (LEARNING_ACTIVITY_TYPES as readonly string[]).includes(value);
}

/** Parse only event type and timestamp. Arbitrary content is never retained. */
export function parseLearningActivity(
  raw: string | null,
  now = Date.now(),
): LearningActivityEvent[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const oldestAllowed = now - MAX_EVENT_AGE_MS;
    return parsed
      .filter((value): value is Record<string, unknown> =>
        typeof value === "object" && value !== null &&
        isActivityType((value as Record<string, unknown>).type) &&
        typeof (value as Record<string, unknown>).occurredAt === "number" &&
        Number.isSafeInteger((value as Record<string, unknown>).occurredAt),
      )
      .filter((value) =>
        (value.occurredAt as number) >= oldestAllowed &&
        (value.occurredAt as number) <= now + MAX_FUTURE_SKEW_MS,
      )
      .map((value) => ({
        type: value.type as LearningActivityType,
        occurredAt: value.occurredAt as number,
      }))
      .slice(-MAX_EVENTS);
  } catch {
    return [];
  }
}

function notifyActivityChanged() {
  window.dispatchEvent(new Event(LEARNING_ACTIVITY_CHANGE_EVENT));
}

export function readLearningActivity(
  storageKey: string,
  storage?: StorageLike,
): LearningActivityEvent[] {
  if (typeof window === "undefined" && !storage) return [];
  try {
    const target = storage ?? window.localStorage;
    return parseLearningActivity(target.getItem(storageKey));
  } catch {
    return [];
  }
}

export function recordLearningActivity(
  storageKey: string,
  type: LearningActivityType,
  occurredAt = Date.now(),
): boolean {
  if (typeof window === "undefined") return false;
  if (!isActivityType(type) || !Number.isSafeInteger(occurredAt)) return false;
  try {
    const events = readLearningActivity(storageKey);
    const next = [...events, { type, occurredAt }].slice(-MAX_EVENTS);
    window.localStorage.setItem(storageKey, JSON.stringify(next));
    notifyActivityChanged();
    return true;
  } catch {
    return false;
  }
}

export function clearLearningActivity(storageKey: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.removeItem(storageKey);
    notifyActivityChanged();
    return true;
  } catch {
    return false;
  }
}

export function subscribeToLearningActivity(notify: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener("storage", notify);
  window.addEventListener(LEARNING_ACTIVITY_CHANGE_EVENT, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(LEARNING_ACTIVITY_CHANGE_EVENT, notify);
  };
}

export function readLearningActivitySnapshot(storageKey: string): string {
  return JSON.stringify(readLearningActivity(storageKey));
}

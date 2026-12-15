import { expect, test } from "@playwright/test";
import {
  learningActivityKey,
  parseLearningActivity,
  readLearningActivity,
} from "../lib/learning-activity";

test.describe("local learning activity", () => {
  test("scopes activity keys by account without including content", () => {
    expect(learningActivityKey("user-123")).toBe("velolearn.learning-activity.v1:user-123");
    expect(learningActivityKey(null)).toBe("velolearn.learning-activity.v1");
  });

  test("accepts only known event types and bounded timestamps", () => {
    const now = 2_000_000_000_000;
    const parsed = parseLearningActivity(JSON.stringify([
      { type: "source_saved", occurredAt: now - 1000, title: "private filename.pdf" },
      { type: "chat_message_sent", occurredAt: now - 500 },
      { type: "source_preview_opened", occurredAt: now + 60 * 60 * 1000 },
      { type: "chat_workspace_opened", occurredAt: now - 2000 },
      { type: "source_saved", occurredAt: "yesterday" },
    ]), now);

    expect(parsed).toEqual([
      { type: "source_saved", occurredAt: now - 1000 },
      { type: "chat_workspace_opened", occurredAt: now - 2000 },
    ]);
    expect(JSON.stringify(parsed)).not.toContain("private filename");
  });

  test("limits retained events to the newest 100", () => {
    const now = 2_000_000_000_000;
    const input = Array.from({ length: 120 }, (_, index) => ({
      type: "source_saved",
      occurredAt: now - 120 + index,
    }));
    const result = parseLearningActivity(JSON.stringify(input), now);
    expect(result).toHaveLength(100);
    expect(result[0].occurredAt).toBe(now - 100);
  });

  test("ignores malformed JSON and expired events", () => {
    const now = 2_000_000_000_000;
    expect(parseLearningActivity("{bad json", now)).toEqual([]);
    expect(parseLearningActivity(JSON.stringify([
      { type: "source_saved", occurredAt: now - 400 * 24 * 60 * 60 * 1000 },
    ]), now)).toEqual([]);
  });

  test("requires bounded durations for completed reading sessions", () => {
    const now = 2_000_000_000_000;
    expect(parseLearningActivity(JSON.stringify([
      { type: "reading_session_completed", occurredAt: now - 100, durationSeconds: 900 },
      { type: "reading_session_completed", occurredAt: now - 200, durationSeconds: 0 },
      { type: "reading_session_completed", occurredAt: now - 300, durationSeconds: 99999 },
    ]), now)).toEqual([
      { type: "reading_session_completed", occurredAt: now - 100, durationSeconds: 900 },
    ]);
  });

  test("keeps activity payloads content-free when normalising stored entries", () => {
    const now = 2_000_000_000_000;
    const parsed = parseLearningActivity(JSON.stringify([{
      type: "source_saved",
      occurredAt: now - 100,
      prompt: "private question",
      documentText: "private document",
      filename: "private.pdf",
    }]), now);
    expect(parsed).toEqual([{ type: "source_saved", occurredAt: now - 100 }]);
  });

  test("reads from an injected storage adapter without browser globals", () => {
    const data = new Map<string, string>();
    const storage = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => data.set(key, value),
    };
    const occurredAt = Date.now() - 1000;
    data.set("activity", JSON.stringify([{ type: "source_saved", occurredAt }]));
    expect(readLearningActivity("activity", storage)).toEqual([
      { type: "source_saved", occurredAt },
    ]);
  });


});

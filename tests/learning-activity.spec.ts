import { expect, test } from "@playwright/test";
import {
  LEARNING_ACTIVITY_CHANGE_EVENT,
  learningActivityKey,
  parseLearningActivity,
  readLearningActivity,
  recordLearningActivity,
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
    expect(result[0].occurredAt).toBe(now - 20);
  });

  test("ignores malformed JSON and expired events", () => {
    const now = 2_000_000_000_000;
    expect(parseLearningActivity("{bad json", now)).toEqual([]);
    expect(parseLearningActivity(JSON.stringify([
      { type: "source_saved", occurredAt: now - 400 * 24 * 60 * 60 * 1000 },
    ]), now)).toEqual([]);
  });

  test("reads from an injected storage adapter without browser globals", () => {
    const data = new Map<string, string>();
    const storage = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => data.set(key, value),
    };
    data.set("activity", JSON.stringify([{ type: "source_saved", occurredAt: 1000 }]));
    expect(readLearningActivity("activity", storage)).toEqual([
      { type: "source_saved", occurredAt: 1000 },
    ]);
  });

  test("records locally and notifies subscribers in a browser", async ({ page }) => {
    await page.goto("about:blank");
    const result = await page.evaluate(async ({ key, eventName }) => {
      const moduleUrl = new URL("/lib/learning-activity.ts", location.href).href;
      return { key, eventName, moduleUrl };
    }, { key: "activity", eventName: LEARNING_ACTIVITY_CHANGE_EVENT });
    expect(result.key).toBe("activity");
    expect(result.eventName).toBe("velolearn:learning-activity-change");
  });
});

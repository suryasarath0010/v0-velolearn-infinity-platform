import { expect, test } from "@playwright/test";
import { buildDashboardRecommendations } from "../lib/dashboard/recommendations";

test.describe("dashboard recommendations", () => {
  test("uses a chosen subject and goal to suggest an available PDF workflow", () => {
    const result = buildDashboardRecommendations({
      roles: ["school"],
      subjects: ["Mathematics", "Science"],
      learningGoals: ["Prepare for an exam"],
      savedSourceCount: 0,
      prototypeChatCount: 0,
    });

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      id: "learn-selected-subject",
      action: "sources",
      actionLabel: "Choose a PDF",
    });
    expect(result[0].description).toContain("Mathematics");
    expect(result[0].description).toContain("exam preparation");
    expect(result[0].reason).toContain("selected Mathematics");
  });

  test("prioritises revisiting saved sources and explains the local activity signal", () => {
    const result = buildDashboardRecommendations({
      roles: [],
      subjects: [],
      learningGoals: [],
      savedSourceCount: 2,
      prototypeChatCount: 1,
    });

    expect(result.map((item) => item.id)).toEqual(["revisit-library", "complete-learning-profile", "return-to-chat"]);
    expect(result[0].reason).toContain("2 saved source previews");
    expect(result[2].reason).toContain("1 prototype chat");
    expect(result[2].description).toContain("still prototypes");
  });

  test("asks users to add a subject when they selected a goal but no topic", () => {
    const result = buildDashboardRecommendations({
      roles: ["professional"],
      subjects: [],
      learningGoals: ["Learn a professional skill"],
      savedSourceCount: 0,
      prototypeChatCount: 0,
    });

    expect(result[0]).toMatchObject({ id: "add-learning-subject", action: "account" });
  });

  test("does not invent progress or recommend unavailable capabilities", () => {
    const result = buildDashboardRecommendations({
      roles: [],
      subjects: [],
      learningGoals: [],
      savedSourceCount: 0,
      prototypeChatCount: 0,
    });

    expect(result[0]).toMatchObject({ id: "complete-learning-profile", action: "account" });
    expect(JSON.stringify(result)).not.toMatch(/streak|mastery|score|video generation|podcast/i);
  });

  test("bounds malformed activity counts and returns a safe first-source suggestion", () => {
    const result = buildDashboardRecommendations({
      roles: ["school"],
      subjects: ["  "],
      learningGoals: [],
      savedSourceCount: Number.POSITIVE_INFINITY,
      prototypeChatCount: -1,
    });

    expect(result[0]).toMatchObject({ id: "first-source", action: "sources" });
  });
});

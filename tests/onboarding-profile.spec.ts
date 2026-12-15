import { expect, test } from "@playwright/test";
import {
  emptyOnboardingProfile,
  onboardingProfileUpdateSchema,
  storedOnboardingProfileSchema,
} from "../lib/onboarding/profile";

const validUpdate = {
  currentStep: 3,
  completed: false,
  data: {
    ...emptyOnboardingProfile,
    roles: ["school"],
    country: "India",
    system: "CBSE",
    grade: "Class 10",
    subjects: ["Mathematics", "Science"],
    themeMode: "light",
    accent: "violet",
    learningGoals: ["Prepare for an exam"],
  },
};

test.describe("onboarding profile validation", () => {
  test("accepts a valid partial profile and a completed profile", () => {
    expect(onboardingProfileUpdateSchema.safeParse(validUpdate).success).toBe(true);
    expect(onboardingProfileUpdateSchema.safeParse({
      ...validUpdate,
      currentStep: 6,
      completed: true,
    }).success).toBe(true);
    expect(onboardingProfileUpdateSchema.safeParse({
      ...validUpdate,
      currentStep: 0,
      completed: true,
    }).success).toBe(true);
  });

  test("rejects unknown fields, invalid preferences and oversized arrays", () => {
    expect(onboardingProfileUpdateSchema.safeParse({
      ...validUpdate,
      isAdmin: true,
    }).success).toBe(false);
    expect(onboardingProfileUpdateSchema.safeParse({
      ...validUpdate,
      data: { ...validUpdate.data, themeMode: "neon" },
    }).success).toBe(false);
    expect(onboardingProfileUpdateSchema.safeParse({
      ...validUpdate,
      data: { ...validUpdate.data, roles: ["school", "university", "professional", "self_learner", "teacher", "admin"] },
    }).success).toBe(false);
  });

  test("rejects impossible completion state and malformed stored data", () => {
    expect(onboardingProfileUpdateSchema.safeParse({
      ...validUpdate,
      currentStep: 2,
      completed: true,
    }).success).toBe(false);
    expect(storedOnboardingProfileSchema.safeParse({
      version: 1,
      currentStep: 6,
      completed: true,
      completedAt: "not-a-date",
      updatedAt: new Date().toISOString(),
      data: emptyOnboardingProfile,
    }).success).toBe(false);
  });
});

test("onboarding profile API fails closed when storage is not configured", async ({ request }, testInfo) => {
  const result = await request.get("/api/onboarding/profile");
  expect([401, 503]).toContain(result.status());
  if (testInfo.project.name === "unconfigured") {
    expect(result.status()).toBe(503);
  }
});

test("onboarding profile API rejects cross-origin writes and invalid payloads", async ({ request }, testInfo) => {
  const crossOrigin = await request.put("/api/onboarding/profile", {
    headers: { Origin: "https://attacker.example", "Content-Type": "application/json" },
    data: validUpdate,
  });
  expect(crossOrigin.status()).toBe(403);

  const invalid = await request.put("/api/onboarding/profile", {
    headers: { Origin: String(testInfo.project.use.baseURL), "Content-Type": "application/json" },
    data: { ...validUpdate, unexpected: true },
  });
  expect(invalid.status()).toBe(400);
});

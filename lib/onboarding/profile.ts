import { z } from "zod";

export const onboardingRoles = ["school", "university", "professional", "self_learner", "teacher"] as const;
export const onboardingThemes = ["dark", "light", "system"] as const;
export const onboardingAccents = ["cyan", "violet", "blue", "green", "pink", "orange"] as const;
export const onboardingBackgrounds = ["gradient", "solid", "wallpaper"] as const;
export const onboardingGoals = [
  "Prepare for an exam",
  "Understand a subject deeply",
  "Learn a professional skill",
  "Research a topic",
  "Teach or mentor others",
  "Explore personal interests",
] as const;

export const onboardingProfileDataSchema = z.object({
  roles: z.array(z.enum(onboardingRoles)).max(5),
  country: z.string().max(80),
  system: z.string().max(100),
  grade: z.string().max(80),
  organisation: z.string().max(120),
  subjects: z.array(z.string().trim().min(1).max(80)).max(10),
  otherSubject: z.string().max(80),
  themeMode: z.enum(onboardingThemes),
  accent: z.enum(onboardingAccents),
  backgroundStyle: z.enum(onboardingBackgrounds),
  language: z.string().min(1).max(40),
  learningGoals: z.array(z.enum(onboardingGoals)).max(6),
}).strict();

export const onboardingProfileUpdateSchema = z.object({
  currentStep: z.number().int().min(0).max(6),
  completed: z.boolean(),
  data: onboardingProfileDataSchema,
}).strict().superRefine((value, context) => {
  if (value.completed && value.currentStep !== 6 && value.currentStep !== 0) {
    context.addIssue({ code: "custom", path: ["currentStep"], message: "Completed onboarding must be at the final step or skipped." });
  }
});

export const storedOnboardingProfileSchema = z.object({
  version: z.literal(1),
  currentStep: z.number().int().min(0).max(6),
  completed: z.boolean(),
  completedAt: z.string().datetime().nullable(),
  updatedAt: z.string().datetime(),
  data: onboardingProfileDataSchema,
}).strict();

export type OnboardingProfileData = z.infer<typeof onboardingProfileDataSchema>;
export type StoredOnboardingProfile = z.infer<typeof storedOnboardingProfileSchema>;
export type OnboardingProfileUpdate = z.infer<typeof onboardingProfileUpdateSchema>;

export const emptyOnboardingProfile: OnboardingProfileData = {
  roles: [],
  country: "",
  system: "",
  grade: "",
  organisation: "",
  subjects: [],
  otherSubject: "",
  themeMode: "dark",
  accent: "cyan",
  backgroundStyle: "gradient",
  language: "English",
  learningGoals: [],
};

"use client";

import { useEffect } from "react";
import { onboardingProfileDataSchema, type OnboardingProfileData } from "@/lib/onboarding/profile";

const accents: Record<OnboardingProfileData["accent"], string> = {
  cyan: "#06b6d4",
  violet: "#8b5cf6",
  blue: "#3b82f6",
  green: "#16a34a",
  pink: "#ec4899",
  orange: "#f97316",
};

function applyAppearance(profile: OnboardingProfileData, systemDark: boolean) {
  const root = document.documentElement;
  const dark = profile.themeMode === "dark" || (profile.themeMode === "system" && systemDark);
  const primary = accents[profile.accent];
  const colors = dark
    ? { background: "#080b12", foreground: "#f8fafc", card: "#111827", secondary: "#1f2937", muted: "#273244", border: "rgba(255,255,255,.12)", input: "rgba(255,255,255,.06)", sidebar: "#0b1020" }
    : { background: "#f5f7fb", foreground: "#172033", card: "#ffffff", secondary: "#e8edf5", muted: "#e9eef6", border: "rgba(15,23,42,.14)", input: "rgba(15,23,42,.05)", sidebar: "#ffffff" };

  root.classList.toggle("dark", dark);
  root.dataset.theme = dark ? "dark" : "light";
  root.dataset.background = profile.backgroundStyle;
  root.style.colorScheme = dark ? "dark" : "light";
  root.style.setProperty("--background", colors.background);
  root.style.setProperty("--foreground", colors.foreground);
  root.style.setProperty("--card", colors.card);
  root.style.setProperty("--card-foreground", colors.foreground);
  root.style.setProperty("--popover", colors.card);
  root.style.setProperty("--popover-foreground", colors.foreground);
  root.style.setProperty("--secondary", colors.secondary);
  root.style.setProperty("--secondary-foreground", colors.foreground);
  root.style.setProperty("--muted", colors.muted);
  root.style.setProperty("--muted-foreground", dark ? "#a1a1aa" : "#64748b");
  root.style.setProperty("--primary", primary);
  root.style.setProperty("--primary-foreground", "#ffffff");
  root.style.setProperty("--accent", primary);
  root.style.setProperty("--accent-foreground", "#ffffff");
  root.style.setProperty("--ring", primary);
  root.style.setProperty("--border", colors.border);
  root.style.setProperty("--input", colors.input);
  root.style.setProperty("--sidebar", colors.sidebar);
  root.style.setProperty("--sidebar-foreground", colors.foreground);
  root.style.setProperty("--sidebar-primary", primary);
  root.style.setProperty("--sidebar-accent", colors.secondary);

  document.body.style.backgroundImage = profile.backgroundStyle === "solid"
    ? "none"
    : profile.backgroundStyle === "wallpaper"
      ? (dark
        ? "radial-gradient(ellipse at 15% 10%, rgba(139,92,246,.22), transparent 42%), radial-gradient(ellipse at 85% 85%, rgba(6,182,212,.16), transparent 40%)"
        : "radial-gradient(ellipse at 15% 10%, rgba(139,92,246,.12), transparent 42%), radial-gradient(ellipse at 85% 85%, rgba(6,182,212,.10), transparent 40%)")
      : (dark
        ? "linear-gradient(135deg, rgba(6,182,212,.06), transparent 48%, rgba(139,92,246,.08))"
        : "linear-gradient(135deg, rgba(6,182,212,.05), transparent 48%, rgba(139,92,246,.06))");
  document.body.style.backgroundAttachment = "fixed";
}

export function AppearanceProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    let currentProfile: OnboardingProfileData | null = null;

    const refresh = async () => {
      try {
        const response = await fetch("/api/onboarding/profile", { credentials: "same-origin", cache: "no-store" });
        if (!response.ok) return;
        const body: unknown = await response.json();
        if (typeof body !== "object" || body === null || !("profile" in body)) return;
        const profile = (body as { profile?: unknown }).profile;
        if (typeof profile !== "object" || profile === null || !("data" in profile)) return;
        const parsed = onboardingProfileDataSchema.safeParse((profile as { data?: unknown }).data);
        if (!parsed.success) return;
        currentProfile = parsed.data;
        applyAppearance(currentProfile, media.matches);
      } catch {
        // Keep the default appearance if profile preferences cannot be loaded.
      }
    };

    const onSystemChange = () => {
      if (currentProfile) applyAppearance(currentProfile, media.matches);
    };
    const onAppearanceUpdate = (event: Event) => {
      const detail = (event as CustomEvent<unknown>).detail;
      const parsed = onboardingProfileDataSchema.safeParse(detail);
      if (!parsed.success) return;
      currentProfile = parsed.data;
      applyAppearance(currentProfile, media.matches);
    };

    void refresh();
    media.addEventListener("change", onSystemChange);
    window.addEventListener("velolearn:appearance-updated", onAppearanceUpdate);
    return () => {
      media.removeEventListener("change", onSystemChange);
      window.removeEventListener("velolearn:appearance-updated", onAppearanceUpdate);
    };
  }, []);

  return children;
}

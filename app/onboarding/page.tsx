import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { createClient } from "@/lib/supabase/server";
import { isAuthConfigured } from "@/lib/supabase/config";
import { storedOnboardingProfileSchema, type StoredOnboardingProfile } from "@/lib/onboarding/profile";

export const metadata: Metadata = {
  title: "Get started | VeloLearn",
  description: "Set up your personalised VeloLearn learning space.",
};

export default async function OnboardingPage() {
  let initialProfile: StoredOnboardingProfile | null = null;
  const persistenceEnabled = isAuthConfigured();

  if (persistenceEnabled) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) redirect("/login?next=%2Fonboarding");

    const saved = storedOnboardingProfileSchema.safeParse(data.user.user_metadata?.velolearn_onboarding);
    if (saved.success && saved.data.completed) redirect("/dashboard");
    initialProfile = saved.success ? saved.data : null;
  }

  return <OnboardingWizard initialProfile={initialProfile} persistenceEnabled={persistenceEnabled} />;
}

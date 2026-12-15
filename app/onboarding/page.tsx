import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { createClient } from "@/lib/supabase/server";
import { isAuthConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Get started | VeloLearn",
  description: "Set up your personalised VeloLearn learning space.",
};

export default async function OnboardingPage() {
  if (isAuthConfigured()) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) redirect("/login?next=%2Fonboarding");
  }

  return <OnboardingWizard />;
}

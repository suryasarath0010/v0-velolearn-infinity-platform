import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountSettings, type AccountUser } from "@/components/account/account-settings";
import { createClient } from "@/lib/supabase/server";
import { isAuthConfigured } from "@/lib/supabase/config";
import { storedOnboardingProfileSchema } from "@/lib/onboarding/profile";

export const metadata: Metadata = {
  title: "Account | VeloLearn",
  description: "Manage your VeloLearn account.",
};

export default async function AccountPage() {
  if (!isAuthConfigured()) return <AccountSettings user={null} />;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/login?next=%2Faccount");

  const u = data.user;
  const meta = (u.user_metadata ?? {}) as {
    display_name?: unknown;
    full_name?: unknown;
    name?: unknown;
  };
  const pick = (...values: unknown[]) =>
    values.find((v): v is string => typeof v === "string" && v.trim().length > 0) ?? "";
  const providers = Array.isArray(u.app_metadata?.providers)
    ? (u.app_metadata.providers as string[])
    : [];
  const user: AccountUser = {
    email: u.email ?? "",
    // Google/GitHub/Apple may supply a name; the person can still change it.
    displayName: pick(meta.display_name, meta.full_name, meta.name),
    emailConfirmed: Boolean(u.email_confirmed_at),
    providers,
    createdAt: u.created_at,
  };
  const savedProfile = storedOnboardingProfileSchema.safeParse(u.user_metadata?.velolearn_onboarding);
  return <AccountSettings user={user} initialOnboardingProfile={savedProfile.success ? savedProfile.data : null} />;
}

import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-panel";
import { enabledOAuthProviders, isAuthConfigured } from "@/lib/supabase/config";
import { safeNext } from "@/lib/auth/redirect";

export const metadata: Metadata = {
  title: "Create account | VeloLearn",
  description: "Create a VeloLearn account.",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthPanel
      mode="signup"
      configured={isAuthConfigured()}
      providers={enabledOAuthProviders()}
      next={safeNext(params.next, "/onboarding")}
      callbackError={params.error}
    />
  );
}

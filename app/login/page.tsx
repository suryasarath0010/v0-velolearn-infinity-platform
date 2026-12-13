import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-panel";
import { enabledOAuthProviders, isAuthConfigured } from "@/lib/supabase/config";
import { safeNext } from "@/lib/auth/redirect";

export const metadata: Metadata = {
  title: "Sign in | VeloLearn",
  description: "Sign in to VeloLearn.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthPanel
      mode="login"
      configured={isAuthConfigured()}
      providers={enabledOAuthProviders()}
      next={safeNext(params.next)}
      callbackError={params.error}
    />
  );
}

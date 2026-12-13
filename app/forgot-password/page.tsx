import type { Metadata } from "next";
import { ForgotPasswordPanel } from "@/components/auth/forgot-password-panel";
import { isAuthConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Forgot password | VeloLearn",
  description: "Reset your VeloLearn password.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordPanel configured={isAuthConfigured()} />;
}

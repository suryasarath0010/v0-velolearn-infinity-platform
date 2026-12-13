import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { isAuthConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Forgot password | VeloLearn",
  description: "Reset your VeloLearn password.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm configured={isAuthConfigured()} />;
}

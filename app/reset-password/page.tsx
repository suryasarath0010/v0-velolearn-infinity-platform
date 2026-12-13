import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { isAuthConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Choose a new password | VeloLearn",
  description: "Choose a new VeloLearn password.",
};

export default function ResetPasswordPage() {
  return <ResetPasswordForm configured={isAuthConfigured()} />;
}

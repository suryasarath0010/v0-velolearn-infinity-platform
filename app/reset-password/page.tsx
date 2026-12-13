import type { Metadata } from "next";
import { ResetPasswordPanel } from "@/components/auth/reset-password-panel";

export const metadata: Metadata = {
  title: "Reset password | VeloLearn",
  description: "Choose a new VeloLearn account password.",
};

export default function ResetPasswordPage() {
  return <ResetPasswordPanel />;
}

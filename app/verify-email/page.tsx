import type { Metadata } from "next";
import { VerifyEmailPanel } from "@/components/auth/verify-email-panel";

export const metadata: Metadata = {
  title: "Verify email | VeloLearn",
  description: "Verify your VeloLearn email address.",
};

export default function VerifyEmailPage() {
  return <VerifyEmailPanel />;
}

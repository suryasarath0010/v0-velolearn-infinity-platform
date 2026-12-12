import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-panel";

export const metadata: Metadata = {
  title: "Create account | VeloLearn",
  description: "Create a VeloLearn account.",
};

export default function SignupPage() {
  return <AuthPanel mode="signup" />;
}

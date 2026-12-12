import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-panel";

export const metadata: Metadata = {
  title: "Sign in | VeloLearn",
  description: "Sign in to VeloLearn.",
};

export default function LoginPage() {
  return <AuthPanel mode="login" />;
}

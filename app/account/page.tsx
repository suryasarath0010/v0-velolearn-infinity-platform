import type { Metadata } from "next";
import { AccountSettings } from "@/components/account/account-settings";

export const metadata: Metadata = {
  title: "Account preview | VeloLearn",
  description: "Preview VeloLearn account and profile settings.",
};

export default function AccountPage() {
  return <AccountSettings />;
}

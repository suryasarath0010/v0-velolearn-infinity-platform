import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountSettings, type AccountUser } from "@/components/account/account-settings";
import { createClient } from "@/lib/supabase/server";
import { isAuthConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Account | VeloLearn",
  description: "Manage your VeloLearn account.",
};

export default async function AccountPage() {
  if (!isAuthConfigured()) return <AccountSettings user={null} />;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/login?next=%2Faccount");

  const u = data.user;
  const meta = (u.user_metadata ?? {}) as { display_name?: unknown };
  const providers = Array.isArray(u.app_metadata?.providers)
    ? (u.app_metadata.providers as string[])
    : [];
  const user: AccountUser = {
    email: u.email ?? "",
    displayName: typeof meta.display_name === "string" ? meta.display_name : "",
    emailConfirmed: Boolean(u.email_confirmed_at),
    providers,
    createdAt: u.created_at,
  };
  return <AccountSettings user={user} />;
}

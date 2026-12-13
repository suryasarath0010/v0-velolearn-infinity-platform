import { redirect } from "next/navigation";
import { DashboardClient, type DashboardUser } from "@/components/dashboard/dashboard-client";
import { createClient } from "@/lib/supabase/server";
import { isAuthConfigured } from "@/lib/supabase/config";

// The proxy already redirects signed-out visitors; this checks again on the
// server so the page is safe even if the proxy were bypassed.
export default async function DashboardPage() {
  let user: DashboardUser | null = null;
  if (isAuthConfigured()) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) redirect("/login?next=%2Fdashboard");
    user = { id: data.user.id, email: data.user.email ?? null };
  }
  return <DashboardClient user={user} />;
}

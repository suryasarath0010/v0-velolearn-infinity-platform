import { createClient } from "@/lib/supabase/server";
import { isAuthConfigured } from "@/lib/supabase/config";
import { createAdminClient } from "@/lib/supabase/admin";
import { resolveAiEntitlements } from "@/lib/entitlements/server";
import { getAiUsageSummary } from "@/lib/entitlements/usage";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function jsonError(message: string, status: number) {
  return Response.json(
    { error: message },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export async function GET() {
  if (!isAuthConfigured()) {
    return jsonError("Account usage is unavailable until authentication is configured.", 503);
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      return jsonError("Please sign in to view account usage.", 401);
    }

    const adminClient = createAdminClient();
    if (!adminClient) {
      return jsonError("Account usage is temporarily unavailable.", 503);
    }

    const resolved = await resolveAiEntitlements(adminClient, data.user.id);
    if (!resolved.available) {
      return jsonError("Subscription details are temporarily unavailable.", 503);
    }

    const monthlyLimitUnits = resolved.entitlements.ai.monthlyCharacterUnits;
    const usage = await getAiUsageSummary(
      adminClient,
      data.user.id,
      monthlyLimitUnits,
    );
    if (!usage) {
      return jsonError("Usage details are temporarily unavailable.", 503);
    }

    return Response.json(
      {
        planId: resolved.planId,
        planLabel: resolved.planId.charAt(0).toUpperCase() + resolved.planId.slice(1),
        monthlyLimitUnits: usage.monthlyLimitUnits,
        usedUnits: usage.usedUnits,
        remainingUnits: usage.remainingUnits,
        monthStart: usage.monthStart,
        monthEnd: usage.monthEnd,
        unitLabel: "characters",
        accountingNote: "Input and generated output characters. This is a temporary measure, not provider token usage.",
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("Account usage is temporarily unavailable.", 503);
  }
}

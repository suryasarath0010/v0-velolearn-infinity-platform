import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  getPlanEntitlements,
  type VeloLearnPlanId,
  type VeloLearnEntitlements,
} from "@/lib/entitlements/catalog";

type SubscriptionRow = {
  plan_id: string;
  status: string;
  current_period_start: string | null;
  current_period_end: string | null;
};

export type ResolvedAiEntitlements =
  | {
      available: true;
      planId: VeloLearnPlanId;
      entitlements: VeloLearnEntitlements;
    }
  | { available: false };

/** Pure policy function: only an active, in-period trusted record grants a paid tier. */
export function resolvePlanFromSubscription(
  row: SubscriptionRow | null,
  now = Date.now(),
): VeloLearnPlanId {
  if (!row || !["active", "trialing", "canceled"].includes(row.status)) {
    return "free";
  }

  if (row.current_period_start) {
    const start = Date.parse(row.current_period_start);
    if (!Number.isFinite(start) || start > now) return "free";
  }

  // Paid access always requires an explicit, unexpired billing period end.
  // Missing dates never turn a stale record into permanent premium access.
  if (!row.current_period_end) return "free";
  const end = Date.parse(row.current_period_end);
  if (!Number.isFinite(end) || end <= now) return "free";

  const entitlements = getPlanEntitlements(row.plan_id);
  return entitlements === getPlanEntitlements("free")
    ? "free"
    : (row.plan_id as VeloLearnPlanId);
}

/** Resolve plan state from a service-role-only table; never accept browser claims. */
export async function resolveAiEntitlements(
  client: SupabaseClient,
  userId: string,
): Promise<ResolvedAiEntitlements> {
  try {
    const { data, error } = await client
      .from("account_subscriptions")
      .select("plan_id,status,current_period_start,current_period_end")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) return { available: false };

    const row = data as SubscriptionRow | null;
    const planId = resolvePlanFromSubscription(row);
    return {
      available: true,
      planId,
      entitlements: getPlanEntitlements(planId),
    };
  } catch {
    return { available: false };
  }
}

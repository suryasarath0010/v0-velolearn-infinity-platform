import {
  getPlanEntitlements,
  type VeloLearnPlanId,
} from "@/lib/entitlements/catalog";

export type SubscriptionRow = {
  plan_id: string;
  status: string;
  current_period_start: string | null;
  current_period_end: string | null;
};

/** Only an active, in-period trusted record grants a paid tier. */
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
  if (!row.current_period_end) return "free";
  const end = Date.parse(row.current_period_end);
  if (!Number.isFinite(end) || end <= now) return "free";

  const entitlements = getPlanEntitlements(row.plan_id);
  return entitlements === getPlanEntitlements("free")
    ? "free"
    : (row.plan_id as VeloLearnPlanId);
}

/** Character units are a temporary provider-neutral proxy, not token billing. */
export function calculateAiCharacterUnits(
  inputCharacters: number,
  outputCharacters: number,
): number {
  if (
    !Number.isSafeInteger(inputCharacters) ||
    !Number.isSafeInteger(outputCharacters) ||
    inputCharacters < 0 ||
    outputCharacters < 0
  ) {
    throw new RangeError("AI character usage must be non-negative integers.");
  }
  return inputCharacters + outputCharacters;
}

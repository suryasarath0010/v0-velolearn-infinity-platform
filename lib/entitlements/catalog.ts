/**
 * Central, provider-neutral VeloLearn entitlement catalog.
 *
 * The character budgets below are initial engineering defaults, not published
 * prices or a promise of paid-plan availability. Keep them server-side and
 * resolve a learner's plan from a trusted billing/subscription record only.
 */
export const MAX_STUDY_PACK_OUTPUT_CHARS = 100_000;

export const PLAN_ENTITLEMENTS = {
  free: { ai: { studyPackOutputChars: 8_000, monthlyCharacterUnits: 100_000 } },
  plus: { ai: { studyPackOutputChars: 20_000, monthlyCharacterUnits: 500_000 } },
  pro: { ai: { studyPackOutputChars: 50_000, monthlyCharacterUnits: 2_000_000 } },
  ultra: { ai: { studyPackOutputChars: 100_000, monthlyCharacterUnits: 5_000_000 } },
} as const;

export type VeloLearnPlanId = keyof typeof PLAN_ENTITLEMENTS;
export type VeloLearnEntitlements =
  (typeof PLAN_ENTITLEMENTS)[VeloLearnPlanId];

/**
 * Unknown or absent plans fail closed to Free. Call this only with a plan ID
 * resolved by trusted server-side subscription logic, never a browser value.
 */
export function getPlanEntitlements(planId: unknown): VeloLearnEntitlements {
  if (
    typeof planId === "string" &&
    Object.prototype.hasOwnProperty.call(PLAN_ENTITLEMENTS, planId)
  ) {
    return PLAN_ENTITLEMENTS[planId as VeloLearnPlanId];
  }
  return PLAN_ENTITLEMENTS.free;
}

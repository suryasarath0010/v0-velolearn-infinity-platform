import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { VeloLearnPlanId } from "@/lib/entitlements/catalog";

type RpcResult = {
  allowed?: unknown;
  settled?: unknown;
  remaining?: unknown;
  reason?: unknown;
};

function readRpcResult(data: unknown): RpcResult | null {
  const value = Array.isArray(data) ? data[0] : data;
  return value && typeof value === "object" ? (value as RpcResult) : null;
}

export type AiUsageReservation =
  | { allowed: true; remainingUnits: number }
  | { allowed: false; reason: "monthly_limit" | "unavailable" };

/** Atomically reserve input plus the maximum permitted output before AI work. */
export async function reserveAiUsage(
  client: SupabaseClient,
  reservation: {
    requestId: string;
    userId: string;
    planId: VeloLearnPlanId;
    inputCharacters: number;
    reservedOutputCharacters: number;
    monthlyLimitUnits: number;
  },
): Promise<AiUsageReservation> {
  try {
    const { data, error } = await client.rpc("reserve_ai_usage", {
      p_request_id: reservation.requestId,
      p_user_id: reservation.userId,
      p_plan_id: reservation.planId,
      p_input_characters: reservation.inputCharacters,
      p_reserved_output_characters: reservation.reservedOutputCharacters,
      p_monthly_limit_units: reservation.monthlyLimitUnits,
    });
    if (error) return { allowed: false, reason: "unavailable" };

    const result = readRpcResult(data);
    if (!result || typeof result.allowed !== "boolean") {
      return { allowed: false, reason: "unavailable" };
    }
    if (!result.allowed) {
      return {
        allowed: false,
        reason: result.reason === "monthly_limit" ? "monthly_limit" : "unavailable",
      };
    }

    return {
      allowed: true,
      remainingUnits:
        typeof result.remaining === "number" && Number.isSafeInteger(result.remaining)
          ? Math.max(result.remaining, 0)
          : 0,
    };
  } catch {
    return { allowed: false, reason: "unavailable" };
  }
}

/** Settle the reservation against actual generated character usage. */
export async function settleAiUsage(
  client: SupabaseClient,
  requestId: string,
  userId: string,
  outputCharacters: number,
): Promise<boolean> {
  try {
    const { data, error } = await client.rpc("settle_ai_usage", {
      p_request_id: requestId,
      p_user_id: userId,
      p_output_characters: outputCharacters,
    });
    if (error) return false;
    return readRpcResult(data)?.settled === true;
  } catch {
    return false;
  }
}

/** Release unused allowance when a request fails or is cancelled. */
export async function releaseAiUsage(
  client: SupabaseClient,
  requestId: string,
  userId: string,
): Promise<void> {
  try {
    await client.rpc("release_ai_usage", {
      p_request_id: requestId,
      p_user_id: userId,
    });
  } catch {
    // The database expires abandoned reservations after ten minutes.
  }
}


export type AiUsageSummary = {
  usedUnits: number;
  monthlyLimitUnits: number;
  remainingUnits: number;
  monthStart: string;
  monthEnd: string;
};

/** Read aggregate usage for the UTC month; never exposes ledger rows. */
export async function getAiUsageSummary(
  client: SupabaseClient,
  userId: string,
  monthlyLimitUnits: number,
): Promise<AiUsageSummary | null> {
  try {
    const { data, error } = await client.rpc("get_ai_usage_summary", {
      p_user_id: userId,
      p_monthly_limit_units: monthlyLimitUnits,
    });
    if (error) return null;

    const result = readRpcResult(data) as (RpcResult & {
      used_units?: unknown;
      monthly_limit_units?: unknown;
      remaining_units?: unknown;
      month_start?: unknown;
      month_end?: unknown;
    }) | null;

    if (
      !result ||
      typeof result.used_units !== "number" ||
      !Number.isSafeInteger(result.used_units) ||
      typeof result.monthly_limit_units !== "number" ||
      !Number.isSafeInteger(result.monthly_limit_units) ||
      typeof result.remaining_units !== "number" ||
      !Number.isSafeInteger(result.remaining_units) ||
      typeof result.month_start !== "string" ||
      typeof result.month_end !== "string"
    ) {
      return null;
    }

    return {
      usedUnits: Math.max(0, result.used_units),
      monthlyLimitUnits: result.monthly_limit_units,
      remainingUnits: Math.max(0, result.remaining_units),
      monthStart: result.month_start,
      monthEnd: result.month_end,
    };
  } catch {
    return null;
  }
}

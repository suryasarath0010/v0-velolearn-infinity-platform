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

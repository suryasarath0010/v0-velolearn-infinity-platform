import "server-only";

import { createClient } from "@/lib/supabase/server";
import { parseBenchmarkRoleRateLimitDetails } from "@/lib/ai/benchmark-role-rate-limit";

export type ManageBenchmarkRoleInput = {
  operation: "grant" | "revoke";
  targetUserId: string;
  role: "reviewer" | "adjudicator" | "privacy_reviewer";
  datasetId: string;
  assignmentId: string | null;
  reasonCode: "project_assignment" | "review_complete" | "access_expired" | "policy_violation" | "correction";
};

export type ManageBenchmarkRoleResult =
  | { status: "unauthenticated" }
  | { status: "forbidden" }
  | { status: "unavailable" }
  | { status: "rate_limited"; retryAfterSeconds: string }
  | { status: "conflict" }
  | { status: "not_found" }
  | { status: "success"; assignmentId: string; operation: "grant" | "revoke"; occurredAt: string };

/**
 * Uses the caller's verified Supabase session for the RPC. The database derives
 * the actor independently from auth.uid(); no service-role impersonation or
 * caller-supplied actor identifier is involved. The SECURITY DEFINER RPC
 * rechecks dataset-admin scope and writes the assignment and audit event
 * atomically.
 */
export async function manageCurrentBenchmarkRole(
  input: ManageBenchmarkRoleInput,
): Promise<ManageBenchmarkRoleResult> {
  let supabase: Awaited<ReturnType<typeof createClient>>;
  try {
    supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return { status: "unauthenticated" };
  } catch {
    return { status: "unauthenticated" };
  }

  try {
    const { data, error } = await supabase.rpc("manage_benchmark_role_assignment", {
      p_operation: input.operation,
      p_target_user_id: input.targetUserId,
      p_role: input.role,
      p_dataset_id: input.datasetId,
      p_assignment_id: input.assignmentId,
      p_reason_code: input.reasonCode,
    });
    if (error) {
      const code = typeof error.code === "string" ? error.code : "";
      if (code === "42501") return { status: "forbidden" };
      if (code === "23505") return { status: "conflict" };
      if (code === "P0002") return { status: "not_found" };
      if (code === "PGRST") {
        const rateLimit = parseBenchmarkRoleRateLimitDetails(error.details);
        if (rateLimit) return { status: "rate_limited", retryAfterSeconds: rateLimit.retryAfterSeconds };
      }
      return { status: "unavailable" };
    }
    if (!Array.isArray(data) || data.length !== 1) return { status: "unavailable" };
    const row = data[0] as Record<string, unknown>;
    if (
      typeof row.assignment_id !== "string" ||
      row.operation !== input.operation ||
      typeof row.occurred_at !== "string"
    ) {
      return { status: "unavailable" };
    }
    return {
      status: "success",
      assignmentId: row.assignment_id,
      operation: input.operation,
      occurredAt: row.occurred_at,
    };
  } catch {
    return { status: "unavailable" };
  }
}

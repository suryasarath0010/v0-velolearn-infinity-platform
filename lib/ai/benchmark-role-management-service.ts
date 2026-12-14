import "server-only";

import { authorizeCurrentBenchmarkUser } from "@/lib/ai/benchmark-access-service";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type ManageBenchmarkRoleInput = {
  operation: "grant" | "revoke";
  targetUserId: string;
  role: "reviewer" | "adjudicator" | "privacy_reviewer";
  datasetId: string;
  assignmentId: string | null;
  reason: string;
};

export type ManageBenchmarkRoleResult =
  | { status: "unauthenticated" }
  | { status: "forbidden" }
  | { status: "unavailable" }
  | { status: "conflict" }
  | { status: "not_found" }
  | { status: "success"; assignmentId: string; operation: "grant" | "revoke"; occurredAt: string };

/**
 * Only an already-assigned dataset administrator can manage non-admin roles.
 * The actor comes from Supabase Auth, never from the request body. The database
 * RPC independently rechecks the actor's current assignment and writes the
 * assignment and audit event in one transaction.
 */
export async function manageCurrentBenchmarkRole(
  input: ManageBenchmarkRoleInput,
): Promise<ManageBenchmarkRoleResult> {
  let actorId: string;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return { status: "unauthenticated" };
    actorId = data.user.id;
  } catch {
    return { status: "unauthenticated" };
  }

  const access = await authorizeCurrentBenchmarkUser({
    datasetId: input.datasetId,
    action: "freeze_dataset",
  });
  if (access.status === "unauthenticated") return access;
  if (access.status === "unavailable") return access;
  if (access.status !== "allowed") return { status: "forbidden" };

  const admin = createAdminClient();
  if (!admin) return { status: "unavailable" };

  try {
    const { data, error } = await admin.rpc("manage_benchmark_role_assignment", {
      p_operation: input.operation,
      p_actor_id: actorId,
      p_target_user_id: input.targetUserId,
      p_role: input.role,
      p_dataset_id: input.datasetId,
      p_assignment_id: input.assignmentId,
      p_reason: input.reason,
    });
    if (error) {
      const code = typeof error.code === "string" ? error.code : "";
      if (code === "42501") return { status: "forbidden" };
      if (code === "23505") return { status: "conflict" };
      if (code === "P0002") return { status: "not_found" };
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

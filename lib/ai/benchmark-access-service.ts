import "server-only";

import {
  authorizeBenchmarkAction,
  parseBenchmarkRoleStoreRows,
  type BenchmarkAction,
} from "@/lib/ai/benchmark-access-policy";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type BenchmarkAccessServiceResult =
  | { status: "unauthenticated" }
  | { status: "unavailable" }
  | { status: "denied"; reason: string }
  | { status: "allowed" };

/**
 * Resolves the caller from the verified Supabase session, then asks a
 * server-only RPC for the caller's assignments. The RPC is intentionally
 * absent until the private role store is reviewed and implemented. Any
 * missing configuration, RPC error, malformed result, or policy error denies
 * access; there is no request/JWT metadata fallback.
 */
export async function authorizeCurrentBenchmarkUser(input: {
  datasetId: string;
  action: BenchmarkAction;
}): Promise<BenchmarkAccessServiceResult> {
  let userId: string;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return { status: "unauthenticated" };
    userId = data.user.id;
  } catch {
    return { status: "unauthenticated" };
  }

  const admin = createAdminClient();
  if (!admin) return { status: "unavailable" };

  let result: { data: unknown; error: unknown };
  try {
    result = await admin.rpc("get_benchmark_role_assignments", {
      p_user_id: userId,
      p_dataset_id: input.datasetId,
    });
  } catch {
    return { status: "unavailable" };
  }
  if (result.error) return { status: "unavailable" };

  const parsed = parseBenchmarkRoleStoreRows(result.data);
  if (!parsed.ok) return { status: "unavailable" };

  const decision = authorizeBenchmarkAction({
    userId,
    datasetId: input.datasetId,
    action: input.action,
    assignments: parsed.assignments,
  });
  return decision.allowed
    ? { status: "allowed" }
    : { status: "denied", reason: decision.reason };
}

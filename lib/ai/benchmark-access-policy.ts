import { z } from "zod";

export const BENCHMARK_REVIEWER_ROLES = [
  "reviewer",
  "adjudicator",
  "privacy_reviewer",
  "dataset_admin",
] as const;

export const BENCHMARK_ACTIONS = [
  "read_dataset",
  "read_test_split",
  "annotate",
  "adjudicate",
  "record_privacy_review",
  "freeze_dataset",
  "import_dataset",
  "export_dataset",
] as const;

export const benchmarkRoleAssignmentSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(BENCHMARK_REVIEWER_ROLES),
  datasetId: z.string().regex(/^[a-z][a-z0-9-]{2,79}$/).nullable(),
  grantedBy: z.string().uuid().nullable(),
  grantedAt: z.string().datetime({ offset: true }),
  revokedAt: z.string().datetime({ offset: true }).nullable(),
}).strict();

const benchmarkRoleStoreRowSchema = z.object({
  user_id: z.string().uuid(),
  role: z.enum(BENCHMARK_REVIEWER_ROLES),
  dataset_id: z.string().regex(/^[a-z][a-z0-9-]{2,79}$/).nullable(),
  granted_by: z.string().uuid().nullable(),
  granted_at: z.string().datetime({ offset: true }),
  revoked_at: z.string().datetime({ offset: true }).nullable(),
}).strict();

/** Parse only the exact, narrow row shape returned by the trusted role-store RPC. */
export function parseBenchmarkRoleStoreRows(input: unknown):
  | { ok: true; assignments: BenchmarkRoleAssignment[] }
  | { ok: false } {
  if (!Array.isArray(input) || input.length > 100) return { ok: false };
  const parsed = input.map((row) => benchmarkRoleStoreRowSchema.safeParse(row));
  if (parsed.some((row) => !row.success)) return { ok: false };
  return {
    ok: true,
    assignments: parsed.map((row) => {
      if (!row.success) throw new Error("Unreachable invalid benchmark role row.");
      return {
        userId: row.data.user_id,
        role: row.data.role,
        datasetId: row.data.dataset_id,
        grantedBy: row.data.granted_by,
        grantedAt: row.data.granted_at,
        revokedAt: row.data.revoked_at,
      };
    }),
  };
}

export type BenchmarkReviewerRole = z.infer<typeof benchmarkRoleAssignmentSchema>["role"];
export type BenchmarkAction = (typeof BENCHMARK_ACTIONS)[number];
export type BenchmarkRoleAssignment = z.infer<typeof benchmarkRoleAssignmentSchema>;

export interface BenchmarkAccessDecision {
  allowed: boolean;
  reason: "allowed" | "not_authenticated" | "invalid_assignment" | "not_assigned" | "insufficient_role";
}

/**
 * Pure authorization policy. Callers must supply role assignments retrieved
 * from a trusted server-side source; never pass JWT user_metadata or request
 * body role claims here.
 */
export function authorizeBenchmarkAction(input: {
  userId: string | null;
  datasetId: string;
  action: BenchmarkAction;
  assignments: unknown[];
  now?: number;
}): BenchmarkAccessDecision {
  if (!input.userId) return { allowed: false, reason: "not_authenticated" };

  const parsed = input.assignments.map((row) => benchmarkRoleAssignmentSchema.safeParse(row));
  if (parsed.some((result) => !result.success)) {
    return { allowed: false, reason: "invalid_assignment" };
  }

  const now = input.now ?? Date.now();
  const active = parsed.flatMap((result) => {
    if (!result.success) return [];
    const row = result.data;
    const grantedAt = Date.parse(row.grantedAt);
    const revokedAt = row.revokedAt ? Date.parse(row.revokedAt) : null;
    if (row.userId !== input.userId || grantedAt > now || (revokedAt !== null && revokedAt <= now)) {
      return [];
    }
    if (row.datasetId !== null && row.datasetId !== input.datasetId) return [];
    return [row.role];
  });

  if (active.length === 0) return { allowed: false, reason: "not_assigned" };

  const allowedRoles: Record<BenchmarkAction, readonly BenchmarkReviewerRole[]> = {
    read_dataset: ["reviewer", "adjudicator", "privacy_reviewer", "dataset_admin"],
    read_test_split: ["dataset_admin"],
    annotate: ["reviewer", "dataset_admin"],
    adjudicate: ["adjudicator", "dataset_admin"],
    record_privacy_review: ["privacy_reviewer", "dataset_admin"],
    freeze_dataset: ["dataset_admin"],
    import_dataset: ["dataset_admin"],
    export_dataset: ["dataset_admin"],
  };

  return allowedRoles[input.action].some((role) => active.includes(role))
    ? { allowed: true, reason: "allowed" }
    : { allowed: false, reason: "insufficient_role" };
}

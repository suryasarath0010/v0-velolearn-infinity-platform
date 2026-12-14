import { z } from "zod";

export const benchmarkRoleManagementRequestSchema = z.object({
  operation: z.enum(["grant", "revoke"]),
  targetUserId: z.string().uuid(),
  role: z.enum(["reviewer", "adjudicator", "privacy_reviewer"]),
  datasetId: z.string().regex(/^[a-z][a-z0-9-]{2,79}$/),
  assignmentId: z.string().uuid().nullable(),
  reasonCode: z.enum(["project_assignment", "review_complete", "access_expired", "policy_violation", "correction"]),
}).strict().superRefine((value, context) => {
  if (value.operation === "grant" && value.assignmentId !== null) {
    context.addIssue({ code: "custom", path: ["assignmentId"], message: "Grant must not include an assignment ID." });
  }
  if (value.operation === "revoke" && value.assignmentId === null) {
    context.addIssue({ code: "custom", path: ["assignmentId"], message: "Revocation requires an assignment ID." });
  }
});

export type BenchmarkRoleManagementRequest = z.infer<typeof benchmarkRoleManagementRequestSchema>;

/** Require an exact same-origin Origin header for cookie-authenticated mutations. */
export function hasSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

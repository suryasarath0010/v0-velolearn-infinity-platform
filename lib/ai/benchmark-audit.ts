import { z } from "zod";

export const BENCHMARK_AUDIT_ACTIONS = [
  "dataset.created",
  "dataset.imported",
  "dataset.exported",
  "dataset.frozen",
  "annotation.added",
  "adjudication.recorded",
  "privacy_review.recorded",
  "reviewer.assignment_granted",
  "reviewer.assignment_revoked",
] as const;

export const benchmarkAuditEventSchema = z.object({
  eventId: z.string().uuid(),
  datasetId: z.string().regex(/^[a-z][a-z0-9-]{2,79}$/),
  actorUserId: z.string().uuid(),
  action: z.enum(BENCHMARK_AUDIT_ACTIONS),
  targetId: z.string().min(3).max(120).optional(),
  requestId: z.string().uuid(),
  occurredAt: z.string().datetime({ offset: true }),
}).strict();

export type BenchmarkAuditEvent = z.infer<typeof benchmarkAuditEventSchema>;

/**
 * Constructs a minimal audit event from trusted server context. Call only
 * after authenticating the actor and authorizing the corresponding action.
 * This is a schema/helper, not durable or tamper-proof audit storage.
 */
export function createBenchmarkAuditEvent(input: {
  eventId: string;
  datasetId: string;
  authenticatedActorUserId: string;
  action: BenchmarkAuditEvent["action"];
  targetId?: string;
  requestId: string;
  serverTimestamp: string;
}): BenchmarkAuditEvent {
  return benchmarkAuditEventSchema.parse({
    eventId: input.eventId,
    datasetId: input.datasetId,
    actorUserId: input.authenticatedActorUserId,
    action: input.action,
    ...(input.targetId ? { targetId: input.targetId } : {}),
    requestId: input.requestId,
    occurredAt: input.serverTimestamp,
  });
}

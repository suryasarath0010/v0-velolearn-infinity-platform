import { expect, test } from "@playwright/test";
import { createBenchmarkAuditEvent, benchmarkAuditEventSchema } from "../lib/ai/benchmark-audit";

const actorId = "11111111-1111-4111-8111-111111111111";
const eventId = "33333333-3333-4333-8333-333333333333";
const requestId = "44444444-4444-4444-8444-444444444444";

test.describe("minimal benchmark audit events", () => {
  test("builds an event from trusted server actor and timestamp values", () => {
    const event = createBenchmarkAuditEvent({
      eventId,
      datasetId: "claim-eval-demo",
      authenticatedActorUserId: actorId,
      action: "annotation.added",
      targetId: "case-001",
      requestId,
      serverTimestamp: "2026-12-14T12:00:00.000Z",
    });
    expect(event.actorUserId).toBe(actorId);
    expect(event.occurredAt).toBe("2026-12-14T12:00:00.000Z");
    expect(event.targetId).toBe("case-001");
  });

  test("rejects malformed identifiers and unsupported action names", () => {
    expect(() => createBenchmarkAuditEvent({
      eventId: "not-a-uuid",
      datasetId: "claim-eval-demo",
      authenticatedActorUserId: actorId,
      action: "annotation.added",
      requestId,
      serverTimestamp: "2026-12-14T12:00:00.000Z",
    })).toThrow();
    expect(benchmarkAuditEventSchema.safeParse({
      eventId, datasetId: "claim-eval-demo", actorUserId: actorId,
      action: "delete_everything", requestId, occurredAt: "2026-12-14T12:00:00.000Z",
    }).success).toBe(false);
  });

  test("strict schema rejects arbitrary metadata and learner content fields", () => {
    const valid = {
      eventId, datasetId: "claim-eval-demo", actorUserId: actorId,
      action: "dataset.frozen", requestId, occurredAt: "2026-12-14T12:00:00.000Z",
    };
    expect(benchmarkAuditEventSchema.safeParse({ ...valid, sourceText: "private student content" }).success).toBe(false);
    expect(benchmarkAuditEventSchema.safeParse({ ...valid, metadata: { rationale: "free text" } }).success).toBe(false);
  });

  test("does not accept actor identity from an arbitrary actorId property", () => {
    const result = benchmarkAuditEventSchema.safeParse({
      eventId, datasetId: "claim-eval-demo", actorId, action: "dataset.created",
      requestId, occurredAt: "2026-12-14T12:00:00.000Z",
    });
    expect(result.success).toBe(false);
  });
});

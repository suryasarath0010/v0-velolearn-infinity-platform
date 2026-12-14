import { expect, test } from "@playwright/test";
import { authorizeBenchmarkAction } from "../lib/ai/benchmark-access-policy";

const now = Date.parse("2026-12-14T12:00:00.000Z");
const userId = "11111111-1111-4111-8111-111111111111";
const otherUserId = "22222222-2222-4222-8222-222222222222";
const datasetId = "claim-eval-demo";

function assignment(role: string, overrides: Record<string, unknown> = {}) {
  return {
    userId,
    role,
    datasetId,
    grantedBy: otherUserId,
    grantedAt: "2026-12-14T10:00:00.000Z",
    revokedAt: null,
    ...overrides,
  };
}

test.describe("benchmark reviewer authorization policy", () => {
  test("denies unauthenticated callers regardless of supplied assignments", () => {
    expect(authorizeBenchmarkAction({
      userId: null, datasetId, action: "read_dataset",
      assignments: [assignment("dataset_admin")], now,
    })).toEqual({ allowed: false, reason: "not_authenticated" });
  });

  test("reviewer can read and annotate but cannot adjudicate, freeze, export or read test split", () => {
    const assignments = [assignment("reviewer")];
    for (const action of ["read_dataset", "annotate"] as const) {
      expect(authorizeBenchmarkAction({ userId, datasetId, action, assignments, now }).allowed).toBe(true);
    }
    for (const action of ["read_test_split", "adjudicate", "freeze_dataset", "export_dataset"] as const) {
      expect(authorizeBenchmarkAction({ userId, datasetId, action, assignments, now }).allowed).toBe(false);
    }
  });

  test("adjudicator can adjudicate but cannot annotate or access held-out test data", () => {
    const assignments = [assignment("adjudicator")];
    expect(authorizeBenchmarkAction({ userId, datasetId, action: "adjudicate", assignments, now }).allowed).toBe(true);
    expect(authorizeBenchmarkAction({ userId, datasetId, action: "annotate", assignments, now }).allowed).toBe(false);
    expect(authorizeBenchmarkAction({ userId, datasetId, action: "read_test_split", assignments, now }).allowed).toBe(false);
  });

  test("privacy reviewer can record privacy review but cannot freeze or export", () => {
    const assignments = [assignment("privacy_reviewer")];
    expect(authorizeBenchmarkAction({ userId, datasetId, action: "record_privacy_review", assignments, now }).allowed).toBe(true);
    expect(authorizeBenchmarkAction({ userId, datasetId, action: "freeze_dataset", assignments, now }).allowed).toBe(false);
    expect(authorizeBenchmarkAction({ userId, datasetId, action: "export_dataset", assignments, now }).allowed).toBe(false);
  });

  test("dataset admin can perform governance actions including test-split access", () => {
    const assignments = [assignment("dataset_admin")];
    for (const action of ["read_test_split", "freeze_dataset", "import_dataset", "export_dataset"] as const) {
      expect(authorizeBenchmarkAction({ userId, datasetId, action, assignments, now }).allowed).toBe(true);
    }
  });

  test("ignores assignments for another user or another dataset", () => {
    const assignments = [
      assignment("dataset_admin", { userId: otherUserId }),
      assignment("reviewer", { datasetId: "different-dataset" }),
    ];
    expect(authorizeBenchmarkAction({ userId, datasetId, action: "annotate", assignments, now }))
      .toEqual({ allowed: false, reason: "not_assigned" });
  });

  test("revoked and future-dated assignments do not grant access", () => {
    const assignments = [
      assignment("dataset_admin", { revokedAt: "2026-12-14T11:00:00.000Z" }),
      assignment("reviewer", { grantedAt: "2026-12-14T13:00:00.000Z" }),
    ];
    expect(authorizeBenchmarkAction({ userId, datasetId, action: "read_dataset", assignments, now }).allowed).toBe(false);
  });

  test("global assignments apply to every dataset while scoped assignments do not", () => {
    expect(authorizeBenchmarkAction({
      userId, datasetId: "another-dataset", action: "annotate",
      assignments: [assignment("reviewer", { datasetId: null })], now,
    }).allowed).toBe(true);
    expect(authorizeBenchmarkAction({
      userId, datasetId: "another-dataset", action: "annotate",
      assignments: [assignment("reviewer")], now,
    }).allowed).toBe(false);
  });

  test("malformed role rows fail closed instead of being partially trusted", () => {
    expect(authorizeBenchmarkAction({
      userId, datasetId, action: "freeze_dataset",
      assignments: [assignment("dataset_admin"), { ...assignment("reviewer"), role: "superuser" }], now,
    })).toEqual({ allowed: false, reason: "invalid_assignment" });
  });

  test("request-supplied privilege names are not valid role assignments", () => {
    expect(authorizeBenchmarkAction({
      userId, datasetId, action: "export_dataset",
      assignments: [{ role: "dataset_admin", userId }], now,
    }).allowed).toBe(false);
  });
});

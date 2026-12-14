import { expect, test } from "@playwright/test";
import { parseBenchmarkRoleStoreRows } from "../lib/ai/benchmark-access-policy";

const userId = "11111111-1111-4111-8111-111111111111";
const grantedBy = "22222222-2222-4222-8222-222222222222";

const validRow = {
  user_id: userId,
  role: "reviewer",
  dataset_id: "claim-eval-demo",
  granted_by: grantedBy,
  granted_at: "2026-12-14T10:00:00.000Z",
  revoked_at: null,
};

test.describe("benchmark role-store boundary parsing", () => {
  test("maps the exact trusted RPC row shape to policy assignments", () => {
    expect(parseBenchmarkRoleStoreRows([validRow])).toEqual({
      ok: true,
      assignments: [{
        userId,
        role: "reviewer",
        datasetId: "claim-eval-demo",
        grantedBy,
        grantedAt: "2026-12-14T10:00:00.000Z",
        revokedAt: null,
      }],
    });
  });

  test("accepts anonymized grantor identity after account deletion", () => {
    expect(parseBenchmarkRoleStoreRows([{ ...validRow, granted_by: null }])).toEqual({
      ok: true,
      assignments: [{
        userId,
        role: "reviewer",
        datasetId: "claim-eval-demo",
        grantedBy: null,
        grantedAt: "2026-12-14T10:00:00.000Z",
        revokedAt: null,
      }],
    });
  });

  test("accepts an empty trusted result as no assignments", () => {
    expect(parseBenchmarkRoleStoreRows([])).toEqual({ ok: true, assignments: [] });
  });

  test("rejects malformed, oversized, or non-array results", () => {
    expect(parseBenchmarkRoleStoreRows(null)).toEqual({ ok: false });
    expect(parseBenchmarkRoleStoreRows([validRow, { ...validRow, role: "owner" }])).toEqual({ ok: false });
    expect(parseBenchmarkRoleStoreRows([{ ...validRow, is_admin: true }])).toEqual({ ok: false });
    expect(parseBenchmarkRoleStoreRows(Array.from({ length: 101 }, () => validRow))).toEqual({ ok: false });
  });

  test("rejects rows with client-style camelCase or missing trusted grant fields", () => {
    expect(parseBenchmarkRoleStoreRows([{
      userId,
      role: "dataset_admin",
      datasetId: null,
      grantedBy,
      grantedAt: "2026-12-14T10:00:00.000Z",
      revokedAt: null,
    }])).toEqual({ ok: false });
    expect(parseBenchmarkRoleStoreRows([{ ...validRow, granted_by: undefined }])).toEqual({ ok: false });
  });
});

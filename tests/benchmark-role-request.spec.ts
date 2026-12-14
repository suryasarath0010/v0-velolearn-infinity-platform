import { expect, test } from "@playwright/test";
import {
  benchmarkRoleManagementRequestSchema,
  hasSameOrigin,
} from "../lib/ai/benchmark-role-request";

const validGrant = {
  operation: "grant",
  targetUserId: "b1000000-0000-4000-8000-000000000002",
  role: "reviewer",
  datasetId: "claim-eval-demo",
  assignmentId: null,
  reasonCode: "project_assignment",
} as const;

test.describe("benchmark role management request boundary", () => {
  test("accepts a valid grant and revoke contract", () => {
    expect(benchmarkRoleManagementRequestSchema.safeParse(validGrant).success).toBe(true);
    expect(benchmarkRoleManagementRequestSchema.safeParse({
      ...validGrant,
      operation: "revoke",
      assignmentId: "b1000000-0000-4000-8000-000000000003",
      reasonCode: "review_complete",
    }).success).toBe(true);
  });

  test("rejects unknown privilege fields and invalid role values", () => {
    expect(benchmarkRoleManagementRequestSchema.safeParse({ ...validGrant, isAdmin: true }).success).toBe(false);
    expect(benchmarkRoleManagementRequestSchema.safeParse({ ...validGrant, role: "dataset_admin" }).success).toBe(false);
  });

  test("rejects malformed grant and revoke assignment IDs", () => {
    expect(benchmarkRoleManagementRequestSchema.safeParse({
      ...validGrant,
      assignmentId: "b1000000-0000-4000-8000-000000000003",
    }).success).toBe(false);
    expect(benchmarkRoleManagementRequestSchema.safeParse({
      ...validGrant,
      operation: "revoke",
      assignmentId: null,
    }).success).toBe(false);
  });

  test("rejects unknown reason codes, invalid datasets and malformed users", () => {
    expect(benchmarkRoleManagementRequestSchema.safeParse({ ...validGrant, reasonCode: "contains-private-data" }).success).toBe(false);
    expect(benchmarkRoleManagementRequestSchema.safeParse({ ...validGrant, datasetId: "../other" }).success).toBe(false);
    expect(benchmarkRoleManagementRequestSchema.safeParse({ ...validGrant, targetUserId: "not-a-uuid" }).success).toBe(false);
  });

  test("requires an exact same-origin Origin header", () => {
    expect(hasSameOrigin(new Request("https://app.example/api/benchmark/roles"))).toBe(false);
    expect(hasSameOrigin(new Request("https://app.example/api/benchmark/roles", {
      headers: { Origin: "null" },
    }))).toBe(false);
    expect(hasSameOrigin(new Request("https://app.example/api/benchmark/roles", {
      headers: { Origin: "https://evil.example" },
    }))).toBe(false);
    expect(hasSameOrigin(new Request("https://app.example/api/benchmark/roles", {
      headers: { Origin: "not a url" },
    }))).toBe(false);
    expect(hasSameOrigin(new Request("https://app.example/api/benchmark/roles", {
      headers: { Origin: "https://app.example" },
    }))).toBe(true);
  });
});

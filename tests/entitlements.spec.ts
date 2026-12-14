import { expect, test } from "@playwright/test";
import { getPlanEntitlements } from "../lib/entitlements/catalog";
import { resolvePlanFromSubscription } from "../lib/entitlements/server";

const now = Date.parse("2026-12-14T12:00:00.000Z");

test.describe("server-resolved subscription entitlements", () => {
  test("missing subscription safely resolves to Free", () => {
    expect(resolvePlanFromSubscription(null, now)).toBe("free");
  });

  test("active in-period subscription receives its configured plan", () => {
    expect(resolvePlanFromSubscription({
      plan_id: "pro",
      status: "active",
      current_period_start: "2026-12-01T00:00:00.000Z",
      current_period_end: "2027-01-01T00:00:00.000Z",
    }, now)).toBe("pro");
  });

  test("trialing subscription receives its configured plan only while valid", () => {
    expect(resolvePlanFromSubscription({
      plan_id: "plus",
      status: "trialing",
      current_period_start: "2026-12-01T00:00:00.000Z",
      current_period_end: "2026-12-20T00:00:00.000Z",
    }, now)).toBe("plus");
  });

  test("canceled subscription remains active only through its paid period", () => {
    const row = {
      plan_id: "pro",
      status: "canceled",
      current_period_start: "2026-12-01T00:00:00.000Z",
      current_period_end: "2026-12-20T00:00:00.000Z",
    };
    expect(resolvePlanFromSubscription(row, now)).toBe("pro");
    expect(resolvePlanFromSubscription(row, Date.parse("2026-12-21T00:00:00.000Z"))).toBe("free");
  });

  test("past-due, expired, unknown and malformed subscriptions fail closed to Free", () => {
    for (const status of ["past_due", "expired", "pending", ""]) {
      expect(resolvePlanFromSubscription({
        plan_id: "ultra",
        status,
        current_period_start: null,
        current_period_end: null,
      }, now)).toBe("free");
    }
    expect(resolvePlanFromSubscription({
      plan_id: "ultra",
      status: "active",
      current_period_start: "not-a-date",
      current_period_end: null,
    }, now)).toBe("free");
  });

  test("missing billing period end never grants indefinite paid access", () => {
    expect(resolvePlanFromSubscription({
      plan_id: "ultra",
      status: "active",
      current_period_start: null,
      current_period_end: null,
    }, now)).toBe("free");
    expect(resolvePlanFromSubscription({
      plan_id: "ultra",
      status: "canceled",
      current_period_start: null,
      current_period_end: null,
    }, now)).toBe("free");
  });

  test("unknown plan IDs cannot grant paid entitlements", () => {
    expect(resolvePlanFromSubscription({
      plan_id: "founder-infinite",
      status: "active",
      current_period_start: null,
      current_period_end: null,
    }, now)).toBe("free");
    expect(getPlanEntitlements("founder-infinite")).toEqual(getPlanEntitlements("free"));
  });

  test("future-dated and ended subscription periods fail closed", () => {
    expect(resolvePlanFromSubscription({
      plan_id: "plus",
      status: "active",
      current_period_start: "2027-01-01T00:00:00.000Z",
      current_period_end: "2027-02-01T00:00:00.000Z",
    }, now)).toBe("free");
    expect(resolvePlanFromSubscription({
      plan_id: "plus",
      status: "active",
      current_period_start: null,
      current_period_end: "2026-12-14T11:59:59.000Z",
    }, now)).toBe("free");
  });
});

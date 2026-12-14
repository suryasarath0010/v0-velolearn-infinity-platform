import { expect, test } from "@playwright/test";
import { requiresAuthenticatedAiAccess } from "../lib/neural-engine/access";

test.describe("Neural Engine authentication gate", () => {
  test("blocks AI when a provider is configured but authentication is not", () => {
    expect(requiresAuthenticatedAiAccess(true, false)).toBe(true);
  });

  test("allows the authenticated AI path when both are configured", () => {
    expect(requiresAuthenticatedAiAccess(true, true)).toBe(false);
  });

  test("does not require authentication solely for extraction when AI is off", () => {
    expect(requiresAuthenticatedAiAccess(false, false)).toBe(false);
  });

  test("does not block a deployment with auth but no AI provider", () => {
    expect(requiresAuthenticatedAiAccess(false, true)).toBe(false);
  });
});

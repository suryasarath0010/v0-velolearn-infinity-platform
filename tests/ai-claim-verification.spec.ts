import { expect, test } from "@playwright/test";
import { assessClaimWithVerifier, abstainingClaimVerifier } from "../lib/ai/claim-verification";
import { CLAIM_VERIFICATION_SMOKE_SET } from "../lib/ai/claim-verification-benchmark";
import { scoreClaimVerifier } from "../lib/ai/claim-verification-evaluation";

test.describe("semantic claim verification safety boundary", () => {
  test("default verifier abstains and requires human review", async () => {
    const assessment = await assessClaimWithVerifier({
      claimText: "Green plants use sunlight to make food.",
      sourceQuote: "Green plants make food using sunlight.",
    });
    expect(assessment.status).toBe("review_required");
    expect(assessment.verdict).toBe("insufficient_evidence");
    expect(assessment.verifierId).toBeNull();
    expect(assessment.rationale).toContain("not enabled");
  });

  test("does not promote a configured verifier result without benchmark approval", async () => {
    const configuredButUnapproved = {
      id: "test-verifier",
      async verify() {
        return {
          verdict: "entailed" as const,
          rationale: "The claim restates the source.",
          evidenceQuote: "Green plants make food using sunlight.",
        };
      },
    };
    const assessment = await assessClaimWithVerifier(
      { claimText: "Green plants use sunlight to make food.", sourceQuote: "Green plants make food using sunlight." },
      configuredButUnapproved,
    );
    expect(assessment.status).toBe("review_required");
    expect(assessment.verdict).toBe("insufficient_evidence");
    expect(assessment.verifierId).toBeNull();
  });

  test("includes entailed, contradicted and insufficient-evidence benchmark cases", () => {
    expect(CLAIM_VERIFICATION_SMOKE_SET.map((item) => item.expected)).toEqual([
      "entailed",
      "contradicted",
      "insufficient_evidence",
      "contradicted",
      "insufficient_evidence",
    ]);
  });

  test("reports abstention separately from accuracy", () => {
    const metrics = scoreClaimVerifier(
      CLAIM_VERIFICATION_SMOKE_SET,
      ["entailed", "abstain", "insufficient_evidence", "contradicted", "abstain"],
    );
    expect(metrics.total).toBe(5);
    expect(metrics.evaluated).toBe(3);
    expect(metrics.abstained).toBe(2);
    expect(metrics.coverage).toBe(0.6);
    expect(metrics.accuracy).toBe(2 / 3);
  });

  test("rejects incomplete benchmark prediction sets", () => {
    expect(() => scoreClaimVerifier(CLAIM_VERIFICATION_SMOKE_SET, ["abstain"])).toThrow();
  });

  test("invalid verifier output remains review-required", async () => {
    const invalidVerifier = {
      id: "invalid",
      async verify() {
        return { verdict: "maybe" as "entailed", rationale: " " };
      },
    };
    const assessment = await assessClaimWithVerifier(
      { claimText: "A claim.", sourceQuote: "A quote." },
      invalidVerifier,
    );
    expect(assessment.status).toBe("review_required");
    expect(assessment.verdict).toBe("insufficient_evidence");
  });

  test("abstaining verifier is explicit and stable", async () => {
    const result = await abstainingClaimVerifier.verify({
      claimText: "A claim.",
      sourceQuote: "A quote.",
    });
    expect(result.verdict).toBe("insufficient_evidence");
    expect(result.rationale).toContain("Human review");
  });
});

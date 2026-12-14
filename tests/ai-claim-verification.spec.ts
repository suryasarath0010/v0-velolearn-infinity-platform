import { expect, test } from "@playwright/test";
import { assessClaimWithVerifier, abstainingClaimVerifier } from "../lib/ai/claim-verification";
import {
  CLAIM_VERIFICATION_BENCHMARK,
  CLAIM_VERIFICATION_BENCHMARK_LIMITATION,
  CLAIM_VERIFICATION_BENCHMARK_VERSION,
  CLAIM_VERIFICATION_SMOKE_SET,
} from "../lib/ai/claim-verification-benchmark";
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

  test("benchmark is versioned, diverse and explicitly synthetic", () => {
    expect(CLAIM_VERIFICATION_BENCHMARK_VERSION).toBe("synthetic-smoke-v2");
    expect(CLAIM_VERIFICATION_BENCHMARK.length).toBeGreaterThanOrEqual(20);
    expect(CLAIM_VERIFICATION_BENCHMARK_LIMITATION).toContain("not expert-labelled");
    expect(new Set(CLAIM_VERIFICATION_BENCHMARK.map((item) => item.category)).size).toBeGreaterThanOrEqual(7);
    expect(CLAIM_VERIFICATION_SMOKE_SET).toBe(CLAIM_VERIFICATION_BENCHMARK);
    expect(new Set(CLAIM_VERIFICATION_BENCHMARK.map((item) => item.id)).size).toBe(CLAIM_VERIFICATION_BENCHMARK.length);
  });

  test("reports abstention separately from accuracy and builds confusion matrix", () => {
    const metrics = scoreClaimVerifier(
      CLAIM_VERIFICATION_BENCHMARK,
      CLAIM_VERIFICATION_BENCHMARK.map((item) => item.expected),
    );
    expect(metrics.total).toBe(CLAIM_VERIFICATION_BENCHMARK.length);
    expect(metrics.evaluated).toBe(metrics.total);
    expect(metrics.abstained).toBe(0);
    expect(metrics.coverage).toBe(1);
    expect(metrics.accuracy).toBe(1);
    expect(metrics.macroF1).toBe(1);
    expect(metrics.confusionMatrix.entailed.entailed).toBeGreaterThan(0);
  });

  test("abstentions reduce coverage and are counted in their gold-class row", () => {
    const metrics = scoreClaimVerifier(
      CLAIM_VERIFICATION_BENCHMARK.slice(0, 5),
      ["entailed", "abstain", "insufficient_evidence", "contradicted", "abstain"],
    );
    expect(metrics.total).toBe(5);
    expect(metrics.evaluated).toBe(3);
    expect(metrics.abstained).toBe(2);
    expect(metrics.coverage).toBe(0.6);
    expect(metrics.accuracy).toBe(2 / 3);
    expect(metrics.confusionMatrix.entailed.abstain).toBe(1);
    expect(metrics.confusionMatrix.contradicted.abstain).toBe(1);
  });

  test("macro F1 does not hide a missed class when no predictions are made for it", () => {
    const metrics = scoreClaimVerifier(
      CLAIM_VERIFICATION_BENCHMARK.slice(0, 5),
      ["entailed", "entailed", "entailed", "entailed", "entailed"],
    );
    expect(metrics.perClass.contradicted.recall).toBe(0);
    expect(metrics.perClass.contradicted.f1).toBe(0);
    expect(metrics.macroF1).toBeLessThan(1);
  });

  test("all-abstain output has zero coverage and no misleading accuracy", () => {
    const metrics = scoreClaimVerifier(CLAIM_VERIFICATION_BENCHMARK, Array(20).fill("abstain"));
    expect(metrics.coverage).toBe(0);
    expect(metrics.accuracy).toBeNull();
    expect(metrics.abstained).toBe(20);
  });

  test("rejects incomplete prediction sets, duplicate IDs and invalid verdicts", () => {
    expect(() => scoreClaimVerifier(CLAIM_VERIFICATION_BENCHMARK, ["abstain"])).toThrow();
    expect(() => scoreClaimVerifier(
      [CLAIM_VERIFICATION_BENCHMARK[0], CLAIM_VERIFICATION_BENCHMARK[0]],
      ["abstain", "abstain"],
    )).toThrow(/unique/);
    expect(() => scoreClaimVerifier(
      [CLAIM_VERIFICATION_BENCHMARK[0]],
      ["maybe" as "abstain"],
    )).toThrow(/unknown verdict/);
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

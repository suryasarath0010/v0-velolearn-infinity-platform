export type ClaimVerificationVerdict = "entailed" | "contradicted" | "insufficient_evidence";

export interface ClaimVerificationInput {
  claimText: string;
  sourceQuote: string;
}

export interface ClaimVerificationResult {
  verdict: ClaimVerificationVerdict;
  rationale: string;
  /** A verifier may only refer to the supplied source quote. */
  evidenceQuote?: string;
}

export interface ClaimVerifier {
  readonly id: string;
  verify(input: ClaimVerificationInput, signal?: AbortSignal): Promise<ClaimVerificationResult>;
}

export interface ClaimVerificationAssessment {
  status: "not_configured" | "review_required";
  verdict: "insufficient_evidence";
  verifierId: null;
  rationale: string;
}

/**
 * Safe default until an approved semantic verifier is selected, evaluated,
 * and connected. This deliberately abstains; lexical overlap must never
 * silently become a semantic entailment verdict.
 */
export const abstainingClaimVerifier: ClaimVerifier = {
  id: "none",
  async verify() {
    return {
      verdict: "insufficient_evidence",
      rationale: "No semantic claim verifier is configured. Human review is required.",
    };
  },
};

export async function assessClaimWithVerifier(
  input: ClaimVerificationInput,
  verifier: ClaimVerifier = abstainingClaimVerifier,
  signal?: AbortSignal,
): Promise<ClaimVerificationAssessment> {
  const result = await verifier.verify(input, signal);
  const validVerdicts: ClaimVerificationVerdict[] = [
    "entailed",
    "contradicted",
    "insufficient_evidence",
  ];
  if (!validVerdicts.includes(result.verdict) || !result.rationale.trim()) {
    return {
      status: "review_required",
      verdict: "insufficient_evidence",
      verifierId: null,
      rationale: "The verifier returned an invalid result. Human review is required.",
    };
  }

  // Even a configured verifier is not considered approved by existence alone.
  // Until a verifier has passed a separately reviewed benchmark, all results
  // remain review-required and are not represented as factuality guarantees.
  return {
    status: "review_required",
    verdict: "insufficient_evidence",
    verifierId: null,
    rationale: "Semantic verification is not enabled. Human review is required.",
  };
}

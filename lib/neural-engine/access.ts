/**
 * AI processing must never be enabled on a deployment that cannot verify
 * users. PDF extraction without a provider may remain available separately.
 */
export function requiresAuthenticatedAiAccess(
  aiConfigured: boolean,
  authConfigured: boolean,
): boolean {
  return aiConfigured && !authConfigured;
}

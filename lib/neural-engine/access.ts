/**
 * Keep AI processing unavailable until both a provider and authentication
 * are configured. Extraction-only PDF handling remains available without AI.
 */
export function requiresAuthenticatedAiAccess(
  aiConfigured: boolean,
  authConfigured: boolean,
): boolean {
  return aiConfigured && !authConfigured;
}

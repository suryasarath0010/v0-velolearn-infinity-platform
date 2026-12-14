# AI Provider Adapter Contract

VeloLearn currently has no connected AI provider. This document describes the
server-side seam implemented in `lib/ai/provider.ts`.

## Contract

An adapter implements `AiProvider`:

- A stable, non-secret provider identifier.
- A `generateStudyPack` method accepting extracted document text and an
  `AbortSignal`.
- An untrusted return value. Adapters must not bypass application validation.

The shared `generateStudyPackWithProvider` orchestration boundary:

1. Rejects requests that were already cancelled.
2. Invokes the selected adapter with the cancellation signal.
3. Discards a result if cancellation occurred while the adapter was running.
4. Validates the returned value using the strict Study Pack schema in
   `lib/ai/contracts.ts`.

Malformed or unexpected provider output is rejected rather than passed to the
UI. Provider-specific SDK objects must be converted to the shared contract by
the adapter.

## Not implemented yet

- No provider is registered or selected.
- No provider SDK, credentials, gateway, billing, or API calls are configured.
- No retries, automatic failover, token accounting, or provider-specific
  moderation are claimed by this seam.
- The existing Neural Engine intentionally remains in its unconfigured state.

Before connecting a provider, VeloLearn needs an approved provider decision,
adult/guardian and legal review for the intended under-18 audience, server-only
credential configuration, privacy review, and provider-specific safety
controls. Provider terms must not be bypassed through an intermediary.

## Tests

Synthetic tests cover valid and invalid adapter output, cancellation before
the adapter is called, and cancellation while the adapter is running.

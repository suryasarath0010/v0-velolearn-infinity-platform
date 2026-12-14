# VeloLearn AI Entitlements and Usage

## Current implementation

- `lib/entitlements/catalog.ts` defines provisional per-generation output caps.
- `lib/entitlements/server.ts` resolves a learner's plan from the
  service-role-only `account_subscriptions` table.
- Missing, unknown, malformed, past-due, expired, or out-of-period records
  resolve to Free. Paid access requires an explicit future period end.
- The neural-engine route resolves entitlements after authentication and
  applies the output cap before returning a generated Study Pack.
- `lib/entitlements/usage.ts` records only the account ID, task type, plan,
  input/output character counts, and timestamp. It never stores document text,
  generated content, filenames, prompts, or provider responses.
- If subscription lookup or usage recording is unavailable, the AI route fails
  closed rather than bypassing those controls.

## Database boundary

The migration
`supabase/migrations/20261214100000_entitlements_and_ai_usage.sql` creates
service-role-only subscription and usage tables. Browser roles receive no
table privileges. No subscription write API or browser write path exists.

The migration is committed to the feature branch only. It has not been applied
to staging or production. Applying it to staging requires separate review and
authorization by the project/account owner.

## Not implemented

- No payment provider, checkout, webhook, or subscription management UI.
- No trusted process currently writes paid subscription rows. Therefore all
  accounts remain Free until a separately reviewed billing integration exists.
- Usage events are recorded, but monthly allowances, reservations, refunds,
  and dashboard usage summaries are not yet implemented.
- No production database, billing, or AI provider is connected.

## Before enabling paid access

A billing integration must authenticate webhook signatures, validate event
ordering and idempotency, map provider products to the internal plan catalogue,
and update subscription rows using server-only credentials. Browser-provided
plan IDs must never grant entitlements. Add independent tests for webhook
forgery, replay, cancellation, renewal, expiry, and account ownership.

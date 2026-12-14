# VeloLearn AI Entitlements and Usage

## Current implementation

- `lib/entitlements/catalog.ts` defines provisional per-generation output
  caps and monthly character-unit allowances.
- `lib/entitlements/server.ts` resolves a learner's plan from the
  service-role-only `account_subscriptions` table.
- Missing, unknown, malformed, past-due, expired, or out-of-period records
  resolve to Free. Paid access requires an explicit future period end.
- The neural-engine route resolves entitlements after authentication, reserves
  monthly allowance before AI work, enforces the per-generation output cap,
  settles actual usage after success, and releases reservations on failures.
- `lib/entitlements/usage.ts` calls server-only database RPCs. The usage ledger
  stores counts and plan only, never document text, generated content,
  filenames, prompts, or provider responses.
- `GET /api/entitlements/usage` authenticates the current learner, resolves
  their plan server-side, and returns aggregate current-month usage only.
- The signed-in dashboard displays the learner's plan, monthly limit, used
  units, remaining units, period and the temporary character-based accounting
  explanation. The UI never accepts a plan ID or usage count from the browser.
- Reservations are serialized per account and UTC calendar month. Abandoned
  reservations expire after ten minutes; the route's execution ceiling is
  shorter. Database concurrency tests verify that parallel requests cannot
  overspend the same monthly allowance.
- If subscription lookup, reservation, or settlement is unavailable, the AI
  route fails closed rather than bypassing those controls.

## Provisional monthly allowances

| Plan | Output cap per generation | Monthly character units |
| --- | ---: | ---: |
| Free | 8,000 | 100,000 |
| Plus | 20,000 | 500,000 |
| Pro | 50,000 | 2,000,000 |
| Ultra | 100,000 | 5,000,000 |

Monthly character units currently count input characters plus generated output
characters. This is a temporary provider-neutral proxy for usage, not a
provider token count or a reliable measure of AI cost. Replace it with actual
provider token/cost metadata and evaluate the quotas before public pricing or
paid access is announced. These values are engineering defaults only.

## Database boundary

The migration
`supabase/migrations/20261214100000_entitlements_and_ai_usage.sql` creates
service-role-only subscription state and a usage ledger. Browser roles cannot
read or write the usage ledger directly; only the narrow reservation,
settlement, and release RPCs are executable by `service_role`.

The migration is committed to the feature branch only. It has not been applied
to staging or production. The dashboard summary uses a separate restricted
RPC, which returns only aggregate totals and cannot expose individual ledger
events. Applying it to staging requires separate review and
authorization by the project/account owner.

## Not implemented

- No payment provider, checkout, webhook, or subscription management UI.
- No trusted process currently writes paid subscription rows. Therefore all
  accounts remain Free until a separately reviewed billing integration exists.
- No dashboard usage display, allowance renewal UI, refunds, or provider token
  accounting.
- No production database, billing, or AI provider is connected.

## Before enabling paid access

A billing integration must authenticate webhook signatures, validate event
ordering and idempotency, map provider products to the internal plan catalogue,
and update subscription rows using server-only credentials. Browser-provided
plan IDs must never grant entitlements. Add independent tests for webhook
forgery, replay, cancellation, renewal, expiry, and account ownership.

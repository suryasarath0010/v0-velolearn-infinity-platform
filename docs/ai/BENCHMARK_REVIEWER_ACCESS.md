# Benchmark Reviewer Access and Audit Design

## Implemented now

`lib/ai/benchmark-access-policy.ts` defines a pure, deny-by-default authorization
policy for reviewer actions. It accepts role assignments only as input data;
the caller is responsible for retrieving those assignments from a trusted
server-side source after authenticating the user with Supabase Auth.

Roles:
- `reviewer`: read assigned dataset material and submit annotations.
- `adjudicator`: read assigned material and resolve annotation disagreements.
- `privacy_reviewer`: read assigned material and record a privacy-review decision.
- `dataset_admin`: manage datasets, access the held-out test split, freeze,
  import, and export.

Assignments can be scoped to one dataset or global. Future grants, revoked
assignments, another user's grants, and grants scoped to another dataset do
not authorize an action. Malformed assignment input fails closed.

The held-out test split is restricted to dataset administrators to reduce
reviewer contamination. This is a conservative first policy and may later
need a separate evaluator role with controlled access.

## Mandatory server integration rules

- Authenticate every request with Supabase Auth using `auth.getUser()`; do
  not trust a decoded browser token or user ID supplied in the request body.
- Load reviewer assignments from a private server-controlled table or schema.
  Never use `user_metadata` for authorization. Do not accept role names,
  reviewer IDs, or permissions from the browser.
- Use the service-role key only inside a server-only module. Keep its query
  narrow and return only the minimum assignment fields needed by the policy.
- If the role store is missing, unreachable, malformed, or ambiguous, deny
  the action. Never fall back to a request-supplied role or default admin.
- Recheck authorization on every mutation and every dataset read. Do not rely
  on a role cached in a client session.
- Use separate, explicit permissions for annotation, adjudication, privacy
  review, freezing, import/export, and held-out test data.
- Enforce same-site/CSRF protections on mutations, bounded request sizes,
  rate limits, and no-store responses.
- Treat dataset contents and reviewer rationales as untrusted text. Do not
  store secrets or unrelated personal information in audit metadata.

## Audit-event contract for the future persistence layer\n\n`lib/ai/benchmark-audit.ts` now defines a strict, minimal event schema and a helper that takes actor identity and time from trusted server context. It rejects arbitrary metadata and learner-content fields. This is not durable or tamper-proof storage; append-only persistence and database enforcement remain future work.

Every mutation should append a server-generated, append-only event containing
only: event ID, dataset ID, actor user ID, action, target case/annotation ID
when applicable, request correlation ID, and server timestamp. The server
must derive actor identity and timestamp; clients cannot choose them. Audit
events should not contain source text, claim text, annotation rationale,
access tokens, IP addresses, or arbitrary request payloads.

A future migration should deny all direct `anon` and `authenticated`
table access, enable RLS as defense in depth, and grant only narrowly scoped
server-side access. Any security-definer database function must live in a
non-exposed schema, pin `search_path`, validate the authenticated actor,
and have EXECUTE revoked from PUBLIC by default. Prefer ordinary server-side
queries over security-definer functions when possible.

## Not implemented yet

- No reviewer-role or audit tables have been created.
- No Supabase migration has been generated or applied.
- No reviewer API routes, UI, invitations, or account assignments exist.
- The policy module does not authenticate users or fetch assignments itself.
- No real reviewer or learner data is present.

Before adding persistence, create the migration with the Supabase CLI in the
project's development workflow, inspect current Supabase docs and advisors,
test RLS and privilege boundaries against disposable PostgreSQL, and obtain
adult/account-owner review before any hosted database migration is applied.

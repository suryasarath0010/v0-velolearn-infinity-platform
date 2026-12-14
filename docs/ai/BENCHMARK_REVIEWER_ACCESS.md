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

## Implemented server boundary (role store intentionally absent)

- `lib/ai/benchmark-access-service.ts` authenticates each caller with
  `auth.getUser()`, then uses a server-only service-role client to call the
  narrow RPC `get_benchmark_role_assignments`.
- The RPC receives the verified session user ID and requested dataset ID;
  callers cannot supply either a role or an assignment.
- The private role store and lookup RPC now exist in migration
  `20261214160000_benchmark_reviewer_roles.sql`. The table lives in the
  unexposed `private` schema, has RLS enabled, and grants the server role
  read-only access. The RPC is `SECURITY INVOKER`, pins its search path, and
  is executable only by `service_role`.
- The RPC returns only currently effective rows for the verified user and
  requested dataset (plus global assignments), with a hard result ceiling.
  Empty results are a normal denial; missing configuration, RPC errors, and
  malformed or oversized results remain unavailable/denied. No assignment
  rows are seeded by the migration.

The future RPC contract is deliberately narrow: accept only
`p_user_id uuid` and `p_dataset_id text`, and return at most 100 rows with
exactly `user_id`, `role`, `dataset_id`, `granted_by`, `granted_at`,
and `revoked_at`. The server derives `p_user_id` from `auth.getUser()`;
the route accepts only the dataset and action. The RPC is callable only by the server's service role, reads from the private
assignment store, and does not return rationale, email, profile, or unrelated
account data.
- `POST /api/benchmark/authorize` accepts only a bounded JSON object with
  `datasetId` and `action`; unknown fields are rejected. It returns 401 for
  missing authentication, 403 for a valid but unauthorized assignment, and
  503 when the trusted store or its RPC is unavailable. Responses are
  no-store. A supplied Origin must match the request origin.
- `parseBenchmarkRoleStoreRows` accepts only the exact, bounded snake_case
  row shape expected from the trusted RPC; malformed, extra-field, oversized,
  or non-array results fail closed.
- The endpoint is an authorization check only. It does not expose benchmark
  data or perform mutations. Every future data route must call the service
  again immediately before reading or mutating its resource.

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

- The private reviewer-role table and read-only lookup RPC exist; no audit table or assignment-management API exists.
- The migration has been committed but has not been applied to any hosted Supabase project.
- No reviewer data routes, UI, invitations, or account assignments exist; the authorization-check endpoint is not a data API.
- The policy module remains pure; the server service authenticates and calls the intentionally missing role-store RPC.
- No real reviewer assignments or learner data are present. New assignments require trusted database-owner provisioning until a separately reviewed management workflow exists.

The migration and disposable-PostgreSQL SQL test are committed. The CI job
creates a throwaway PostgreSQL 16 instance, models Supabase API roles (including
`service_role` BYPASSRLS), applies the migrations, and checks grants, RLS,
function security mode, dataset scoping, empty assignments, invalid parameters,
and the server-only invocation path. Wait for that CI run to pass before
considering any hosted migration. Hosted application still requires adult /
account-owner review.

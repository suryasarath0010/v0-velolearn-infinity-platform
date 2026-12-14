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

## Implemented server boundary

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

The RPC contract is deliberately narrow: accept only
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
  no-store. A same-origin `Origin` header is required; absent or cross-origin
  values are rejected. Request bodies are streamed with a 4 KB ceiling.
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

## Audit events for benchmark data operations (future)\n\n`lib/ai/benchmark-audit.ts` defines a strict, minimal event schema for future annotation/adjudication/privacy-review data operations. It rejects arbitrary metadata and learner-content fields, but it is not itself durable storage. Role grant/revoke events are already persisted separately by the private append-only `benchmark_role_audit` table and the audited role-management RPC described above.

Every mutation should append a server-generated, append-only event containing
only: event ID, dataset ID, actor user ID, action, target case/annotation ID
when applicable, request correlation ID, and server timestamp. The server
must derive actor identity and timestamp; clients cannot choose them. Audit
events should not contain source text, claim text, annotation rationale,
access tokens, IP addresses, or arbitrary request payloads.

Any future persistence migration for benchmark content events should deny direct `anon` and `authenticated` table access, enable RLS as defense in depth, and grant only narrowly scoped server-side access. Any security-definer database function must live in a
non-exposed schema, pin `search_path`, validate the authenticated actor,
and have EXECUTE revoked from PUBLIC by default. Prefer ordinary server-side
queries over security-definer functions when possible.

## Restricted role management and audit (committed; disposable-DB verification pending)

- `supabase/migrations/20261214170000_benchmark_role_management_audit.sql` adds a private append-only audit table and an authenticated-user `manage_benchmark_role_assignment` RPC whose actor identity is derived from `auth.uid()`.
- `lib/ai/benchmark-role-management-service.ts` verifies the session with `auth.getUser()` and calls the RPC using that same user-scoped Supabase client. The database derives the actor from `auth.uid()` inside the authenticated JWT context, independently rechecks and locks the actor's current admin assignment, and does not accept a caller-supplied actor ID. The RPC is executable by `authenticated` only; `anon` and `service_role` are explicitly denied.
- `POST /api/benchmark/roles` requires a same-origin request, bounded strict JSON, a verified session, and an existing dataset-admin assignment for that dataset. It supports grants and revocations only for `reviewer`, `adjudicator`, and `privacy_reviewer` roles.
- The API prohibits self-grants, self-revocation, global grants, and all grants/revocations of `dataset_admin`. A dataset-scoped admin cannot manage another dataset. Initial/global dataset-admin provisioning remains a database-owner operation outside the application API.
- Grant/revoke and the audit event are one database transaction. Audit rows contain only actor, target, assignment ID, operation, role, dataset, a controlled reason code and server timestamp; direct browser/service-role table access is denied and UPDATE/DELETE are blocked by a trigger. If an account is deleted, actor/target and grantor references are set to NULL while the audit event itself remains, avoiding a permanent account-deletion block and removing direct user linkage.
- The same database RPC now consumes an actor-scoped `benchmark-role:<auth.uid()>` bucket through the atomic `consume_security_rate_limit` upsert. Grant and revoke share a limit of 10 accepted mutations per hour per dataset administrator; direct authenticated RPC calls are covered, over-limit calls return PostgREST HTTP 429 semantics with `Retry-After`, and the counter is incremented only after the administrator check succeeds. Because a PostgREST error aborts the transaction, rejected attempts do not persist an increment; once the accepted-operation threshold is reached, each later attempt is still rejected until the window expires. The CI workflow tests 20 concurrent calls and asserts exactly 10 committed assignments/audit events and 10 throttled calls.
- `lib/ai/benchmark-role-management-service.ts` recognizes only the structured database 429 detail, and `POST /api/benchmark/roles` relays it as HTTP 429 with a bounded `Retry-After` header; unrelated/malformed PostgREST errors remain unavailable. A pure parser has dedicated tests.
- The disposable PostgreSQL workflow now applies and tests this migration, including role grants, revocation, audit append-only behavior and access boundaries.

## Not implemented yet

- The migrations have not been applied to any hosted Supabase project.
- No reviewer data routes, management UI, invitations, or real account assignments exist; the role API only manages metadata and does not expose benchmark content.
- The policy module remains pure; the server service authenticates and calls the private role-store RPC.
- No real reviewer assignments or learner data are present. A first dataset administrator must still be provisioned by a trusted database owner; the application cannot create or promote dataset administrators.

The migration and disposable-PostgreSQL SQL test are committed. The CI job
creates a throwaway PostgreSQL 16 instance, models Supabase API roles (including
`service_role` BYPASSRLS), applies the migrations, and checks grants, RLS,
function security mode, dataset scoping, empty assignments, invalid parameters,
and the server-only invocation path. Wait for that CI run to pass before
considering any hosted migration. Hosted application still requires adult /
account-owner review.

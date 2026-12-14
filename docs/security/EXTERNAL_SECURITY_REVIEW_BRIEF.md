# External Security Review Brief — VeloLearn AI Foundation

## Review status

**Required before any hosted Supabase migration or production deployment.**

- Repository: `suryasarath0010/v0-velolearn-infinity-platform`
- Review branch: `feat/ai-task-contracts`
- Pull request: [#8](https://github.com/suryasarath0010/v0-velolearn-infinity-platform/pull/8)
- Scope includes the reviewer-role mutation rate-limit changes and the surrounding authentication, authorization, database, and audit controls.
- This is a review brief, not evidence that an external review has occurred.
- No hosted migration or production deployment is authorized by this document.

## Requested reviewer

An independent application-security / PostgreSQL security reviewer who is not an author of this implementation. The project account owner should select and engage the reviewer, agree the scope and any fees directly, and provide access through the repository's normal least-privilege review process. Do not share production secrets or learner data.

## Priority review questions

### 1. Authentication and authorization

- Verify that every role-management mutation derives the actor from the verified Supabase Auth context via `auth.uid()`, never from request parameters or browser metadata.
- Verify that only an active dataset administrator for the target dataset (or a global administrator) can grant or revoke roles.
- Review row-locking and transaction behavior when an administrator's assignment is revoked concurrently.
- Confirm that self-grants, self-revocations, cross-dataset administration, and application-level promotion to `dataset_admin` are impossible.
- Review session revocation and stale JWT behavior for privileged operations.

### 2. Database privilege boundaries

- Review every relevant `SECURITY DEFINER` function, including owner identity, pinned `search_path`, EXECUTE grants, schema exposure, and the full call graph.
- Confirm that the authenticated role can execute only the intended role-management RPC, while anon and service_role cannot invoke it.
- Confirm that the nested call to `consume_security_rate_limit` is permitted for the outer function owner without broadening execution rights for API roles.
- Verify private-schema table privileges, RLS state, and the absence of direct browser/service-role write paths.

### 3. Rate limiting and concurrency

- Review the actor-scoped `benchmark-role:<actor UUID>` bucket and the 10-mutations-per-hour policy.
- Confirm that the atomic upsert correctly serializes concurrent calls and that rejected requests cannot create assignments or audit records.
- Verify fail-closed behavior if the limiter errors, malformed limiter results occur, or the database is under contention.
- Confirm that PostgREST maps the `PGRST` exception to HTTP 429 and returns a safe `Retry-After` header in the deployed Supabase/PostgREST version.
- Assess whether actor-only limiting is sufficient or whether an additional dataset-level / operational abuse control is warranted.

### 4. Audit integrity and account deletion

- Verify grant/revoke and audit insertion are transactionally atomic.
- Review the append-only trigger, including its narrow allowance for foreign-key-driven identity anonymization.
- Assess audit retention, monitoring, export, backup, owner/superuser tamper risk, and incident-response requirements.
- Confirm account deletion preserves audit events without retaining direct user identifiers.

### 5. API and application boundary

- Review same-origin checks, request-size limits, strict input schemas, no-store responses, error mapping, and server-side authentication.
- Verify no client-supplied role, actor ID, or trusted authorization field is accepted.
- Review rate-limit behavior when callers invoke the RPC directly rather than through the application route.

### 6. Migrations and operational readiness

- Review migration ordering, repeatability, rollback/recovery strategy, ownership assumptions, and compatibility with the actual Supabase project configuration.
- Identify the owner-controlled first-admin bootstrap procedure and ensure it is auditable.
- Verify the design against a disposable, real Supabase project using actual JWT/PostgREST behavior before any production rollout.
- Review monitoring, alerting, rate-limit cleanup, incident recovery, and access revocation procedures.

## Existing verification and known limitations

The repository's GitHub Actions database workflow uses disposable PostgreSQL 16 with Supabase-like roles and a test `auth.uid()` function. It is useful for SQL invariants and concurrency testing, but it does **not** prove behavior under a real Supabase JWT/PostgREST deployment.

The current implementation has not been applied to a hosted Supabase project. No real reviewer assignments, benchmark content routes, or reviewer UI are provisioned. The audit trigger is not tamper-proof against a database owner or superuser. The external reviewer should independently validate these assumptions and identify any additional blockers.

## Required review deliverables

1. Written findings with severity, affected file/function, exploitability, and recommended remediation.
2. Explicit assessment of authorization boundaries, SECURITY DEFINER ownership/ACLs, rate-limit concurrency, and audit integrity.
3. Re-test results for any remediation.
4. A clear go/no-go recommendation for a **staging-only** Supabase integration test. Production rollout remains a separate decision requiring account-owner approval.

## Stop conditions

Do not apply these migrations to hosted Supabase, provision real reviewer accounts, enable reviewer data access, or deploy production changes until:

- an independent reviewer has completed the assessment;
- all critical/high findings are fixed and retested;
- real Supabase staging integration tests pass;
- an adult/account owner has reviewed and explicitly approved the next operational step.

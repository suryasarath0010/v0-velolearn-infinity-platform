# Supabase staging security review

**Project:** `VeloLearn` (`hogtzpclamgriozgifbr`, `eu-west-1`)
**Review date:** 2026-12-14
**Scope:** Staging-only review and controlled verification. No application data existed in this project, and no production project was changed.

## Finding: public execution privilege on the RLS auto-enable event-trigger function

Supabase initially reported two warnings for `public.rls_auto_enable()`:

- `anon_security_definer_function_executable`
- `authenticated_security_definer_function_executable`

Read-only catalog inspection confirmed:

- The function returns PostgreSQL's `event_trigger` pseudo-type.
- It is `SECURITY DEFINER`, owned by `postgres`, with `search_path = pg_catalog`.
- Its ACL was `NULL`, meaning the default function privileges applied; PostgreSQL grants `EXECUTE` to `PUBLIC` by default.
- `anon`, `authenticated`, and `service_role` consequently had effective `EXECUTE` privilege.
- The function was attached to the enabled `ensure_rls` event trigger for `ddl_command_end`.
- The function body processes table-creation DDL commands in the `public` schema and attempts to enable RLS. Exceptions are logged rather than raised.

The advisor described the function as callable through the PostgREST RPC surface. Because the function returns `event_trigger` and is registered as an event-trigger function, direct SQL/RPC invocation was not assumed to be possible and was not attempted.

## Remediation applied

After the project owner reviewed and approved the staging change, the following narrow permission change was applied:

```sql
REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC;
```

This removed inherited execute access without changing the function owner, security mode, search path, or event-trigger definition. No function was moved, dropped, or disabled.

## Verification results

All checks below were performed against the staging project:

1. `has_function_privilege` returned:
   - `anon`: `false`
   - `authenticated`: `false`
   - `service_role`: `false`
   - `postgres`: `true`
2. The function owner remained `postgres`.
3. The `ensure_rls` event trigger remained enabled and attached to `rls_auto_enable()`.
4. A uniquely named disposable table was created in `public`. Catalog inspection confirmed `relrowsecurity = true` immediately after creation.
5. The disposable table was dropped successfully. A follow-up `to_regclass` check returned `NULL`; no test table remained.
6. Supabase security checks completed with zero findings (`lints: []`, security check status `complete`).

**Result:** the default execute grant is removed, and automatic RLS enablement was verified in staging. No application tables, user records, or storage buckets were added.

## Durable migration

The equivalent idempotent privilege revocation is now recorded in
`supabase/migrations/20261214130000_revoke_rls_auto_enable_execute.sql`.
It revokes execution from `PUBLIC` and, when present, the Supabase API roles
`anon`, `authenticated`, and `service_role`. It safely does nothing if the
function is absent.

The migration has been committed to the security branch, but it has **not**
been applied to any database by this change. The staging project already has
the manual remediation described above. Applying the migration to other
environments, especially production, remains a separate reviewed operation.

## Scope and remaining limitations

- This was a staging-only change. No production database or production configuration was touched.
- No real student data was used.
- The test verifies the event trigger enables RLS on a newly created public table; it does not prove that future application tables have correct row-level policies. RLS enabled with no policies is restrictive by default, but application policy design still requires separate review.
- The `rls_auto_enable()` function's direct RPC-call behavior was not tested.

## References

- [Supabase Event Triggers](https://supabase.com/docs/guides/database/postgres/event-triggers)
- [Supabase Database Functions — function privileges](https://supabase.com/docs/guides/database/functions)
- [Supabase database linter: public SECURITY DEFINER function execution](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable)
- [Supabase database linter: authenticated SECURITY DEFINER function execution](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable)

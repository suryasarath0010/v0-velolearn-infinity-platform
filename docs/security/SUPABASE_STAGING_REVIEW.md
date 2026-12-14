# Supabase staging security review

**Project:** `VeloLearn` (`hogtzpclamgriozgifbr`, `eu-west-1`)
**Review date:** 2026-12-14
**Scope:** Read-only inspection of the staging candidate. No database changes were made.

## Finding: public execution privilege on the RLS auto-enable event-trigger function

Supabase's security advisor reports two warnings for `public.rls_auto_enable()`:

- `anon_security_definer_function_executable`
- `authenticated_security_definer_function_executable`

Read-only catalog inspection confirmed:

- The function returns PostgreSQL's `event_trigger` pseudo-type.
- It is `SECURITY DEFINER`, owned by `postgres`, with `search_path = pg_catalog`.
- Its ACL is `NULL`, meaning the default function privileges apply; PostgreSQL grants `EXECUTE` to `PUBLIC` by default.
- `anon`, `authenticated`, and `service_role` consequently have effective `EXECUTE` privilege.
- The function is attached to the enabled `ensure_rls` event trigger for `ddl_command_end`.
- The function body only processes table-creation DDL commands in the `public` schema and attempts to enable RLS. Exceptions are logged rather than raised.

The advisor describes the function as callable through the PostgREST RPC surface. Because the function returns `event_trigger` and is registered as an event-trigger function, do not assume that a normal SQL/RPC invocation can execute it successfully. Confirm its direct-call behavior only in a controlled staging test. The unnecessary public ACL is still worth removing.

## Proposed narrow remediation — NOT APPLIED

After the Supabase project owner (an adult/guardian) reviews and approves, consider:

```sql
REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC;
```

The catalog currently shows no explicit per-role ACL entries, so the default `PUBLIC` grant is the source of the effective grants observed for `anon` and `authenticated`. Revoking from `PUBLIC` should remove inherited execute access without changing the event-trigger definition or its owner.

Do not change the function to `SECURITY INVOKER`, move it, or drop/disable the event trigger as part of this narrow remediation: those changes could break the automatic RLS guard.

## Required verification after approval

1. Re-query `has_function_privilege` for `anon`, `authenticated`, and `service_role`; each should return false.
2. Confirm `postgres` remains the function owner and the `ensure_rls` event trigger remains enabled and attached to `public.rls_auto_enable()`.
3. In an isolated staging test, create a disposable table in `public` and verify that RLS is enabled automatically.
4. Remove the disposable table after the test, then rerun Supabase security advisors.
5. Confirm the two function-execution warnings are gone and no new security warnings were introduced.

Because the staging project currently has no application tables, users, or storage buckets, this is a low-data-risk candidate for an approved configuration test, but it is still a live database permission change and is intentionally not performed by this sprint.

## References

- [Supabase Event Triggers](https://supabase.com/docs/guides/database/postgres/event-triggers)
- [Supabase Database Functions — function privileges](https://supabase.com/docs/guides/database/functions)
- [Supabase database linter: public SECURITY DEFINER function execution](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable)
- [Supabase database linter: authenticated SECURITY DEFINER function execution](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable)

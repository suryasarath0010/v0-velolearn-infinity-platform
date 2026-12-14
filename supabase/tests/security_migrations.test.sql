-- Run after applying the two security migrations in a disposable PostgreSQL database.
-- The CI workflow creates the roles and a synthetic event-trigger function first.

do $$
declare
  rls_enabled boolean;
  function_owner text;
  function_config text[];
begin
  select c.relrowsecurity
    into rls_enabled
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public'
     and c.relname = 'security_rate_limits';

  if rls_enabled is distinct from true then
    raise exception 'security_rate_limits must have row-level security enabled';
  end if;

  if has_table_privilege('anon', 'public.security_rate_limits', 'SELECT')
     or has_table_privilege('authenticated', 'public.security_rate_limits', 'SELECT')
     or has_table_privilege('service_role', 'public.security_rate_limits', 'SELECT')
  then
    raise exception 'API roles must not read the rate-limit table directly';
  end if;

  if has_table_privilege('anon', 'public.security_rate_limits', 'INSERT')
     or has_table_privilege('authenticated', 'public.security_rate_limits', 'INSERT')
     or has_table_privilege('service_role', 'public.security_rate_limits', 'INSERT')
  then
    raise exception 'API roles must not write the rate-limit table directly';
  end if;

  if has_function_privilege('anon', 'public.consume_security_rate_limit(text,integer,integer)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.consume_security_rate_limit(text,integer,integer)', 'EXECUTE')
  then
    raise exception 'anon and authenticated must not execute the rate-limit function';
  end if;

  if not has_function_privilege('service_role', 'public.consume_security_rate_limit(text,integer,integer)', 'EXECUTE') then
    raise exception 'service_role must execute the rate-limit function';
  end if;

  select pg_get_userbyid(p.proowner), p.proconfig
    into function_owner, function_config
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public'
     and p.proname = 'consume_security_rate_limit';

  if function_owner is distinct from 'postgres' then
    raise exception 'rate-limit SECURITY DEFINER function must be owned by postgres';
  end if;

  if function_config is null
     or not (function_config @> array['search_path=pg_catalog, public'])
  then
    raise exception 'rate-limit function must pin search_path to pg_catalog, public';
  end if;

  if has_function_privilege('anon', 'public.rls_auto_enable()', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.rls_auto_enable()', 'EXECUTE')
     or has_function_privilege('service_role', 'public.rls_auto_enable()', 'EXECUTE')
  then
    raise exception 'API roles must not execute rls_auto_enable';
  end if;

  if not has_function_privilege('postgres', 'public.rls_auto_enable()', 'EXECUTE') then
    raise exception 'postgres owner must retain execute privilege on rls_auto_enable';
  end if;
end
$$;

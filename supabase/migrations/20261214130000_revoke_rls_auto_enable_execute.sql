-- Keep the SECURITY DEFINER event-trigger function unavailable to API roles.
-- The staging project received this change manually during the 2026-12-14 review;
-- this migration makes the same narrow privilege correction reproducible elsewhere.
do $$
declare
  role_name text;
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke execute on function public.rls_auto_enable() from public';

    foreach role_name in array array['anon', 'authenticated', 'service_role'] loop
      if exists (select 1 from pg_roles where rolname = role_name) then
        execute format(
          'revoke execute on function public.rls_auto_enable() from %I',
          role_name
        );
      end if;
    end loop;
  end if;
end
$$;

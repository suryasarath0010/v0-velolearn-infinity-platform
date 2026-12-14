-- Run after 20261214160000_benchmark_reviewer_roles.sql on disposable PostgreSQL.
-- The workflow creates Supabase-like roles; service_role has BYPASSRLS.
insert into auth.users (id)
values
  ('00000000-0000-0000-0000-0000000000c1'),
  ('00000000-0000-0000-0000-0000000000c2'),
  ('00000000-0000-0000-0000-0000000000c3')
on conflict (id) do nothing;

insert into private.benchmark_role_assignments
  (user_id, role, dataset_id, granted_by, granted_at, revoked_at)
values
  ('00000000-0000-0000-0000-0000000000c1', 'reviewer', 'claim-eval-demo',
   '00000000-0000-0000-0000-0000000000c3', '2026-12-01T10:00:00Z', null),
  ('00000000-0000-0000-0000-0000000000c1', 'privacy_reviewer', null,
   '00000000-0000-0000-0000-0000000000c3', '2026-12-02T10:00:00Z', null),
  ('00000000-0000-0000-0000-0000000000c1', 'adjudicator', 'another-dataset',
   '00000000-0000-0000-0000-0000000000c3', '2026-12-03T10:00:00Z', null),
  ('00000000-0000-0000-0000-0000000000c1', 'dataset_admin', 'claim-eval-demo',
   '00000000-0000-0000-0000-0000000000c3', '2026-12-04T10:00:00Z',
   '2026-12-05T10:00:00Z')
on conflict do nothing;

do $$
declare
  table_rls boolean;
  function_is_definer boolean;
  function_config text[];
begin
  select c.relrowsecurity into table_rls
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'private' and c.relname = 'benchmark_role_assignments';

  if table_rls is distinct from true then
    raise exception 'private reviewer role table must have RLS enabled';
  end if;

  if has_schema_privilege('anon', 'private', 'USAGE')
     or has_schema_privilege('authenticated', 'private', 'USAGE')
     or not has_schema_privilege('service_role', 'private', 'USAGE')
  then
    raise exception 'private schema usage grants are not restricted to service_role';
  end if;

  if has_table_privilege('anon', 'private.benchmark_role_assignments', 'SELECT')
     or has_table_privilege('authenticated', 'private.benchmark_role_assignments', 'SELECT')
     or not has_table_privilege('service_role', 'private.benchmark_role_assignments', 'SELECT')
     or has_table_privilege('service_role', 'private.benchmark_role_assignments', 'INSERT')
     or has_table_privilege('service_role', 'private.benchmark_role_assignments', 'UPDATE')
     or has_table_privilege('service_role', 'private.benchmark_role_assignments', 'DELETE')
  then
    raise exception 'reviewer assignment table grants are not read-only for service_role';
  end if;

  if has_function_privilege('anon', 'public.get_benchmark_role_assignments(uuid,text)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.get_benchmark_role_assignments(uuid,text)', 'EXECUTE')
     or not has_function_privilege('service_role', 'public.get_benchmark_role_assignments(uuid,text)', 'EXECUTE')
  then
    raise exception 'reviewer lookup RPC execute grants are not restricted to service_role';
  end if;

  select p.prosecdef, p.proconfig
    into function_is_definer, function_config
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and p.proname = 'get_benchmark_role_assignments'
    and pg_get_function_identity_arguments(p.oid) = 'p_user_id uuid, p_dataset_id text';

  if function_is_definer is distinct from false
     or not ('search_path=pg_catalog, private' = any(function_config))
  then
    raise exception 'reviewer lookup RPC must be SECURITY INVOKER with pinned search_path';
  end if;
end
$$;

-- Service-role invocation exercises the exact RPC contract and dataset scoping.
set role service_role;
do $$
declare
  result_count integer;
  matching_count integer;
  global_count integer;
begin
  select count(*) into result_count
  from public.get_benchmark_role_assignments(
    '00000000-0000-0000-0000-0000000000c1',
    'claim-eval-demo'
  );

  select count(*) into matching_count
  from public.get_benchmark_role_assignments(
    '00000000-0000-0000-0000-0000000000c1',
    'claim-eval-demo'
  )
  where dataset_id = 'claim-eval-demo';

  select count(*) into global_count
  from public.get_benchmark_role_assignments(
    '00000000-0000-0000-0000-0000000000c1',
    'claim-eval-demo'
  )
  where dataset_id is null;

  if result_count <> 2 or matching_count <> 1 or global_count <> 1 then
    raise exception 'RPC must return only matching and global assignments; got total %, matching %, global %',
      result_count, matching_count, global_count;
  end if;


  if exists (
    select 1
    from public.get_benchmark_role_assignments(
      '00000000-0000-0000-0000-0000000000c2',
      'claim-eval-demo'
    )
  ) then
    raise exception 'user without assignments must receive an empty result';
  end if;

  if exists (
    select 1
    from public.get_benchmark_role_assignments(
      '00000000-0000-0000-0000-0000000000c1',
      'claim-eval-demo'
    )
    where user_id <> '00000000-0000-0000-0000-0000000000c1'
       or role not in ('reviewer', 'adjudicator', 'privacy_reviewer', 'dataset_admin')
  ) then
    raise exception 'RPC returned an unexpected user or role';
  end if;

  begin
    perform * from public.get_benchmark_role_assignments(
      null, 'claim-eval-demo'
    );
    raise exception 'RPC accepted a null user ID';
  exception when invalid_parameter_value then
    null;
  end;

  begin
    perform * from public.get_benchmark_role_assignments(
      '00000000-0000-0000-0000-0000000000c1', 'INVALID DATASET'
    );
    raise exception 'RPC accepted an invalid dataset ID';
  exception when invalid_parameter_value then
    null;
  end;

  -- The runtime service role can read through the RPC, but cannot administer
  -- assignments. Provisioning remains a database-owner-only operation.
  begin
    insert into private.benchmark_role_assignments
      (user_id, role, dataset_id, granted_by)
    values
      ('00000000-0000-0000-0000-0000000000c2', 'reviewer', 'claim-eval-demo',
       '00000000-0000-0000-0000-0000000000c3');
    raise exception 'service_role unexpectedly inserted a reviewer assignment';
  exception when insufficient_privilege then
    null;
  end;
end
$$;
reset role;

-- Verify the ordinary API roles cannot invoke the function or inspect the
-- private schema/table. The privilege checks above also cover inherited PUBLIC.

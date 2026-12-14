-- Integration tests run against disposable PostgreSQL with Supabase-like roles.
begin;

insert into auth.users (id)
values
  ('b1000000-0000-4000-8000-000000000001'),
  ('b1000000-0000-4000-8000-000000000002')
on conflict (id) do nothing;

insert into private.benchmark_role_assignments (user_id, role, dataset_id, granted_by, granted_at)
values ('b1000000-0000-4000-8000-000000000001', 'dataset_admin', null,
        'b1000000-0000-4000-8000-000000000001', now());

do $$
begin
  if has_table_privilege('anon', 'private.benchmark_role_audit', 'SELECT')
    or has_table_privilege('authenticated', 'private.benchmark_role_audit', 'SELECT')
    or has_table_privilege('service_role', 'private.benchmark_role_audit', 'SELECT')
  then
    raise exception 'audit table must not be directly readable by API roles';
  end if;
  if has_table_privilege('service_role', 'private.benchmark_role_audit', 'INSERT')
    or has_table_privilege('service_role', 'private.benchmark_role_audit', 'UPDATE')
    or has_table_privilege('service_role', 'private.benchmark_role_audit', 'DELETE')
  then
    raise exception 'service_role must not directly mutate audit records';
  end if;
  if has_function_privilege('anon', 'public.manage_benchmark_role_assignment(text,uuid,text,text,uuid,text)', 'EXECUTE')
    or has_function_privilege('service_role', 'public.manage_benchmark_role_assignment(text,uuid,text,text,uuid,text)', 'EXECUTE')
  then
    raise exception 'anon and service_role must not execute assignment management RPC';
  end if;
  if not has_function_privilege('authenticated', 'public.manage_benchmark_role_assignment(text,uuid,text,text,uuid,text)', 'EXECUTE')
  then
    raise exception 'authenticated role must execute assignment management RPC';
  end if;
end;
$$;

set local role authenticated;
select set_config('request.jwt.claim.sub', 'b1000000-0000-4000-8000-000000000002', true);

do $$
begin
  begin
    perform * from public.manage_benchmark_role_assignment(
      'grant',
      'b1000000-0000-4000-8000-000000000001',
      'reviewer',
      'claim-eval-demo',
      null,
      'project_assignment'
    );
    raise exception 'non-admin unexpectedly granted a role';
  exception when insufficient_privilege then
    null;
  end;
end;
$$;

select set_config('request.jwt.claim.sub', 'b1000000-0000-4000-8000-000000000001', true);

do $$
begin
  begin
    perform * from public.manage_benchmark_role_assignment(
      'grant',
      'b1000000-0000-4000-8000-000000000001',
      'reviewer',
      'claim-eval-demo',
      null,
      'project_assignment'
    );
    raise exception 'self-grant unexpectedly succeeded';
  exception when sqlstate '22023' then
    null;
  end;

  begin
    perform * from public.manage_benchmark_role_assignment(
      'grant',
      'b1000000-0000-4000-8000-000000000002',
      'dataset_admin',
      'claim-eval-demo',
      null,
      'project_assignment'
    );
    raise exception 'dataset_admin promotion unexpectedly succeeded';
  exception when sqlstate '22023' then
    null;
  end;
end;
$$;

create temporary table granted_assignment as
select assignment_id
from public.manage_benchmark_role_assignment(
  'grant',
  'b1000000-0000-4000-8000-000000000002',
  'reviewer',
  'claim-eval-demo',
  null,
  'project_assignment'
);

reset role;

do $$
begin
  if not exists (
    select 1 from private.benchmark_role_assignments
    where user_id = 'b1000000-0000-4000-8000-000000000002'
      and role = 'reviewer' and dataset_id = 'claim-eval-demo'
      and granted_by = 'b1000000-0000-4000-8000-000000000001'
      and revoked_at is null
  ) then
    raise exception 'grant RPC did not create the expected assignment';
  end if;
end;
$$;

set local role authenticated;
select set_config('request.jwt.claim.sub', 'b1000000-0000-4000-8000-000000000001', true);

select * from public.manage_benchmark_role_assignment(
  'revoke',
  'b1000000-0000-4000-8000-000000000002',
  'reviewer',
  'claim-eval-demo',
  (select assignment_id from granted_assignment),
  'review_complete'
);

reset role;

do $$
begin
  if not exists (
    select 1 from private.benchmark_role_assignments
    where user_id = 'b1000000-0000-4000-8000-000000000002'
      and role = 'reviewer' and revoked_at is not null
  ) then
    raise exception 'revoke RPC did not revoke the expected assignment';
  end if;
end;
$$;

do $$
begin
  if (select count(*) from private.benchmark_role_audit) <> 2 then
    raise exception 'grant and revoke must each create one audit event';
  end if;
  if (select count(*) from private.benchmark_role_audit where operation in ('grant', 'revoke')) <> 2 then
    raise exception 'audit event operation mismatch';
  end if;

  delete from auth.users
  where id in (
    'b1000000-0000-4000-8000-000000000001',
    'b1000000-0000-4000-8000-000000000002'
  );

  if (select count(*) from private.benchmark_role_audit) <> 2
    or exists (
      select 1 from private.benchmark_role_audit
      where actor_id is not null or target_user_id is not null
    )
  then
    raise exception 'account deletion must preserve audit events while anonymizing user identities';
  end if;

  begin
    update private.benchmark_role_audit set reason_code = 'correction';
    raise exception 'audit update unexpectedly succeeded';
  exception when sqlstate '55000' then
    null;
  end;
  begin
    delete from private.benchmark_role_audit;
    raise exception 'audit delete unexpectedly succeeded';
  exception when sqlstate '55000' then
    null;
  end;
end;
$$;

rollback;

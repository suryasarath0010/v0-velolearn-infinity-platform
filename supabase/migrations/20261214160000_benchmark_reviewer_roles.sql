-- Private reviewer role assignments and a narrow, server-only lookup RPC.
-- No assignment-management API is provided: rows are provisioned only through
-- trusted database administration until a separately reviewed writer exists.

create schema if not exists private;

revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create table private.benchmark_role_assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null
    check (role in ('reviewer', 'adjudicator', 'privacy_reviewer', 'dataset_admin')),
  dataset_id text
    check (dataset_id is null or dataset_id ~ '^[a-z][a-z0-9-]{2,79}$'),
  granted_by uuid not null references auth.users(id) on delete restrict,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  constraint benchmark_role_assignment_revocation_order
    check (revoked_at is null or revoked_at >= granted_at)
);

comment on table private.benchmark_role_assignments is
  'Private server-controlled benchmark role assignments. No browser or application writer is granted access.';
comment on column private.benchmark_role_assignments.dataset_id is
  'NULL means global scope; otherwise the assignment applies only to this dataset ID.';

create unique index benchmark_role_assignments_active_unique
  on private.benchmark_role_assignments (user_id, role, coalesce(dataset_id, ''))
  where revoked_at is null;

create index benchmark_role_assignments_lookup_idx
  on private.benchmark_role_assignments (user_id, dataset_id, granted_at desc);

alter table private.benchmark_role_assignments enable row level security;

-- Defense in depth: no direct access for API roles. service_role receives
-- read-only access for the SECURITY INVOKER lookup function.
revoke all on table private.benchmark_role_assignments
  from public, anon, authenticated, service_role;
grant select on table private.benchmark_role_assignments to service_role;

create or replace function public.get_benchmark_role_assignments(
  p_user_id uuid,
  p_dataset_id text
)
returns table (
  user_id uuid,
  role text,
  dataset_id text,
  granted_by uuid,
  granted_at timestamptz,
  revoked_at timestamptz
)
language plpgsql
stable
security invoker
set search_path = pg_catalog, private
as $$
begin
  if p_user_id is null
    or p_dataset_id is null
    or p_dataset_id !~ '^[a-z][a-z0-9-]{2,79}$'
  then
    raise exception using
      errcode = '22023',
      message = 'invalid benchmark role lookup parameters';
  end if;

  return query
    select
      assignment.user_id,
      assignment.role,
      assignment.dataset_id,
      assignment.granted_by,
      assignment.granted_at,
      assignment.revoked_at
    from private.benchmark_role_assignments as assignment
    where assignment.user_id = p_user_id
      and (assignment.dataset_id is null or assignment.dataset_id = p_dataset_id)
      and assignment.revoked_at is null
      and assignment.granted_at <= statement_timestamp()
    order by assignment.granted_at desc, assignment.id
    limit 101;
end;
$$;

comment on function public.get_benchmark_role_assignments(uuid, text) is
  'Returns at most 101 minimal role rows for a verified user and one dataset. Executable only by server service_role; application rejects results above 100.';

-- Functions are executable by PUBLIC by default in PostgreSQL. Remove that
-- default explicitly and grant only to the server's service_role.
revoke all on function public.get_benchmark_role_assignments(uuid, text)
  from public, anon, authenticated, service_role;
grant execute on function public.get_benchmark_role_assignments(uuid, text)
  to service_role;

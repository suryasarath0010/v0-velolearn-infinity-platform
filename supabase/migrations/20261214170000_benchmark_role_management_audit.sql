-- Restricted reviewer assignment management and append-only audit history.
-- Application callers must authenticate with Supabase Auth before invoking this
-- RPC. The RPC independently verifies the actor's dataset_admin assignment.

create table private.benchmark_role_audit (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  target_user_id uuid references auth.users(id) on delete set null,
  assignment_id uuid not null,
  operation text not null check (operation in ('grant', 'revoke')),
  role text not null check (role in ('reviewer', 'adjudicator', 'privacy_reviewer')),
  dataset_id text not null check (dataset_id ~ '^[a-z][a-z0-9-]{2,79}$'),
  reason_code text not null check (reason_code in ('project_assignment', 'review_complete', 'access_expired', 'policy_violation', 'correction')),
  occurred_at timestamptz not null default clock_timestamp()
);

comment on table private.benchmark_role_audit is
  'Append-only audit trail for reviewer role grants and revocations. Contains role metadata only, never learner content.';

create index benchmark_role_audit_dataset_time_idx
  on private.benchmark_role_audit (dataset_id, occurred_at desc);
create index benchmark_role_audit_target_time_idx
  on private.benchmark_role_audit (target_user_id, occurred_at desc);

alter table private.benchmark_role_audit enable row level security;
revoke all on table private.benchmark_role_audit from public, anon, authenticated, service_role;
revoke all on sequence private.benchmark_role_audit_id_seq from public, anon, authenticated, service_role;

create or replace function private.reject_benchmark_audit_mutation()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, private
as $$
begin
  -- Permit only FK-driven identity anonymization on account deletion. Every
  -- other field must remain byte-for-byte unchanged; ordinary edits still fail.
  if tg_op = 'UPDATE'
    and new.id = old.id
    and (new.actor_id is not distinct from old.actor_id
      or (old.actor_id is not null and new.actor_id is null))
    and (new.target_user_id is not distinct from old.target_user_id
      or (old.target_user_id is not null and new.target_user_id is null))
    and new.assignment_id = old.assignment_id
    and new.operation = old.operation
    and new.role = old.role
    and new.dataset_id = old.dataset_id
    and new.reason_code = old.reason_code
    and new.occurred_at = old.occurred_at
  then
    return new;
  end if;

  raise exception using errcode = '55000', message = 'benchmark audit records are append-only';
end;
$$;

revoke all on function private.reject_benchmark_audit_mutation() from public, anon, authenticated, service_role;

create trigger benchmark_role_audit_append_only
before update or delete on private.benchmark_role_audit
for each row execute function private.reject_benchmark_audit_mutation();

create or replace function public.manage_benchmark_role_assignment(
  p_operation text,
  p_target_user_id uuid,
  p_role text,
  p_dataset_id text,
  p_assignment_id uuid,
  p_reason_code text
)
returns table (
  assignment_id uuid,
  operation text,
  occurred_at timestamptz
)
language plpgsql
security definer
set search_path = pg_catalog, private
as $$
declare
  v_actor_id uuid;
  v_assignment_id uuid;
  v_occurred_at timestamptz;
  v_rate_limit_result jsonb;
begin
  v_actor_id := auth.uid();

  if v_actor_id is null
    or p_target_user_id is null
    or v_actor_id = p_target_user_id
    or p_role is null
    or p_role not in ('reviewer', 'adjudicator', 'privacy_reviewer')
    or p_dataset_id is null
    or p_dataset_id !~ '^[a-z][a-z0-9-]{2,79}$'
    or p_reason_code is null
    or p_reason_code not in ('project_assignment', 'review_complete', 'access_expired', 'policy_violation', 'correction')
    or p_operation is null
    or p_operation not in ('grant', 'revoke')
  then
    raise exception using errcode = '22023', message = 'invalid benchmark role management request';
  end if;

  -- Lock the qualifying admin assignment until this transaction commits.
  -- A concurrent revocation must either win before this check or wait until
  -- this already-authorized operation has completed.
  perform 1
  from private.benchmark_role_assignments as admin_assignment
  where admin_assignment.user_id = v_actor_id
    and admin_assignment.role = 'dataset_admin'
    and admin_assignment.granted_at <= statement_timestamp()
    and admin_assignment.revoked_at is null
    and (admin_assignment.dataset_id is null or admin_assignment.dataset_id = p_dataset_id)
  for share;

  if not found then
    raise exception using errcode = '42501', message = 'dataset administrator access required';
  end if;

  -- Enforce a shared per-actor budget at the database boundary. This protects
  -- direct PostgREST RPC calls as well as requests routed through the app.
  -- The limiter uses an atomic upsert, so concurrent calls cannot overspend.
  v_rate_limit_result := public.consume_security_rate_limit(
    'benchmark-role:' || v_actor_id::text,
    10,
    3600
  );

  if coalesce((v_rate_limit_result ->> 'allowed')::boolean, false) is not true then
    raise sqlstate 'PGRST'
      using
        message = json_build_object('message', 'Reviewer role mutation rate limit exceeded')::text,
        detail = json_build_object(
          'status', 429,
          'headers', json_build_object(
            'Retry-After', coalesce(v_rate_limit_result ->> 'retry_after_seconds', '3600')
          )
        )::text;
  end if;

  if p_operation = 'grant' then
    if p_assignment_id is not null then
      raise exception using errcode = '22023', message = 'assignment ID is not accepted for grants';
    end if;

    insert into private.benchmark_role_assignments (
      user_id, role, dataset_id, granted_by, granted_at
    )
    values (
      p_target_user_id, p_role, p_dataset_id, v_actor_id, statement_timestamp()
    )
    returning id into v_assignment_id;
  else
    if p_assignment_id is null then
      raise exception using errcode = '22023', message = 'assignment ID is required for revocation';
    end if;

    update private.benchmark_role_assignments as assignment
    set revoked_at = statement_timestamp()
    where assignment.id = p_assignment_id
      and assignment.user_id = p_target_user_id
      and assignment.role = p_role
      and assignment.dataset_id = p_dataset_id
      and assignment.role <> 'dataset_admin'
      and assignment.revoked_at is null
    returning assignment.id into v_assignment_id;

    if v_assignment_id is null then
      raise exception using errcode = 'P0002', message = 'active assignment was not found';
    end if;
  end if;

  insert into private.benchmark_role_audit as audit_event (
    actor_id, target_user_id, assignment_id, operation, role, dataset_id, reason_code
  )
  values (
    v_actor_id, p_target_user_id, v_assignment_id, p_operation, p_role,
    p_dataset_id, p_reason_code
  )
  returning audit_event.occurred_at into v_occurred_at;

  return query select v_assignment_id, p_operation, v_occurred_at;
end;
$$;

comment on function public.manage_benchmark_role_assignment(text, uuid, text, text, uuid, text) is
  'Authenticated-user grant/revoke RPC. Derives the actor from auth.uid(), verifies an existing dataset_admin assignment, prohibits self-grants and dataset_admin grants, and writes an append-only audit event atomically.';

revoke all on function public.manage_benchmark_role_assignment(text, uuid, text, text, uuid, text)
  from public, anon, authenticated, service_role;
grant execute on function public.manage_benchmark_role_assignment(text, uuid, text, text, uuid, text)
  to authenticated;

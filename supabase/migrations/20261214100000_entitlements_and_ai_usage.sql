-- Server-only subscription state and atomic monthly AI usage accounting.
-- Billing/webhook writers are intentionally not implemented in this migration.
create table if not exists public.account_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan_id text not null default 'free'
    check (plan_id in ('free', 'plus', 'pro', 'ultra')),
  status text not null default 'free'
    check (status in ('free', 'trialing', 'active', 'past_due', 'canceled', 'expired')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  updated_at timestamptz not null default now(),
  constraint account_subscriptions_period_order
    check (
      current_period_start is null
      or current_period_end is null
      or current_period_end > current_period_start
    )
);

alter table public.account_subscriptions enable row level security;
revoke all on table public.account_subscriptions from public, anon, authenticated;
grant select on table public.account_subscriptions to service_role;

create table if not exists public.ai_usage_events (
  id bigint generated always as identity primary key,
  request_id uuid not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  task_type text not null check (task_type in ('study_pack')),
  plan_id text not null check (plan_id in ('free', 'plus', 'pro', 'ultra')),
  status text not null default 'reserved'
    check (status in ('reserved', 'settled', 'released')),
  input_characters integer not null check (input_characters between 1 and 100000),
  output_characters integer not null default 0 check (output_characters between 0 and 100000),
  reserved_units integer not null default 0 check (reserved_units >= 0),
  actual_units integer not null default 0 check (actual_units >= 0),
  created_at timestamptz not null default now(),
  settled_at timestamptz
);

alter table public.ai_usage_events enable row level security;
revoke all on table public.ai_usage_events from public, anon, authenticated, service_role;
revoke all on sequence public.ai_usage_events_id_seq from public, anon, authenticated, service_role;

create index if not exists ai_usage_events_user_created_idx
  on public.ai_usage_events (user_id, created_at desc);

comment on table public.account_subscriptions is
  'Trusted server-maintained subscription state. Never write from browser clients.';
comment on table public.ai_usage_events is
  'Minimal AI usage ledger. Stores counts and plan only, never learner content.';

-- Reserve the maximum expected cost before calling an AI provider. A
-- transaction-scoped advisory lock serializes concurrent reservations per
-- account and UTC calendar month, preventing parallel requests overspending.
create or replace function public.reserve_ai_usage(
  p_request_id uuid,
  p_user_id uuid,
  p_plan_id text,
  p_input_characters integer,
  p_reserved_output_characters integer,
  p_monthly_limit_units integer
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  now_time timestamptz := clock_timestamp();
  month_start timestamptz := date_trunc('month', clock_timestamp() at time zone 'UTC') at time zone 'UTC';
  used_units bigint;
  requested_units integer;
begin
  if p_request_id is null
    or p_user_id is null
    or p_plan_id is null or p_plan_id not in ('free', 'plus', 'pro', 'ultra')
    or p_input_characters is null or p_input_characters < 1 or p_input_characters > 100000
    or p_reserved_output_characters is null or p_reserved_output_characters < 1 or p_reserved_output_characters > 100000
    or p_monthly_limit_units is null or p_monthly_limit_units < 1 or p_monthly_limit_units > 100000000
  then
    raise exception 'invalid AI usage reservation parameters';
  end if;

  requested_units := p_input_characters + p_reserved_output_characters;
  if requested_units > p_monthly_limit_units then
    return jsonb_build_object('allowed', false, 'reason', 'monthly_limit', 'used', 0,
      'remaining', p_monthly_limit_units, 'limit', p_monthly_limit_units);
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(p_user_id::text || ':' || month_start::text, 0)
  );

  -- Abandoned requests cannot consume allowance forever. The API route has a
  -- shorter execution ceiling than this reservation lease.
  update public.ai_usage_events
  set status = 'released', reserved_units = 0, settled_at = now_time
  where user_id = p_user_id
    and status = 'reserved'
    and created_at >= month_start
    and created_at < now_time - interval '10 minutes';

  select coalesce(sum(
    case when status = 'settled' then actual_units
         when status = 'reserved' then reserved_units
         else 0 end
  ), 0)
  into used_units
  from public.ai_usage_events
  where user_id = p_user_id
    and created_at >= month_start
    and created_at < now_time
    and status in ('reserved', 'settled');

  if used_units + requested_units > p_monthly_limit_units then
    return jsonb_build_object(
      'allowed', false,
      'reason', 'monthly_limit',
      'used', used_units,
      'remaining', greatest(p_monthly_limit_units - used_units, 0),
      'limit', p_monthly_limit_units
    );
  end if;

  insert into public.ai_usage_events (
    request_id, user_id, task_type, plan_id, status,
    input_characters, reserved_units
  )
  values (
    p_request_id, p_user_id, 'study_pack', p_plan_id, 'reserved',
    p_input_characters, requested_units
  );

  return jsonb_build_object(
    'allowed', true,
    'used', used_units,
    'remaining', p_monthly_limit_units - used_units - requested_units,
    'limit', p_monthly_limit_units,
    'reserved', requested_units
  );
end;
$$;

create or replace function public.settle_ai_usage(
  p_request_id uuid,
  p_user_id uuid,
  p_output_characters integer
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  usage_row public.ai_usage_events%rowtype;
  now_time timestamptz := clock_timestamp();
  month_start timestamptz;
  actual integer;
  request_created_at timestamptz;
begin
  if p_request_id is null
    or p_user_id is null
    or p_output_characters is null or p_output_characters < 0 or p_output_characters > 100000
  then
    raise exception 'invalid AI usage settlement parameters';
  end if;

  select created_at into request_created_at
  from public.ai_usage_events
  where request_id = p_request_id and user_id = p_user_id;

  if not found then
    return jsonb_build_object('settled', false, 'reason', 'reservation_not_found');
  end if;

  month_start := date_trunc('month', request_created_at at time zone 'UTC') at time zone 'UTC';
  -- Match the reservation function's lock order: advisory lock before row lock.
  perform pg_advisory_xact_lock(
    hashtextextended(p_user_id::text || ':' || month_start::text, 0)
  );

  select * into usage_row
  from public.ai_usage_events
  where request_id = p_request_id and user_id = p_user_id
  for update;

  if not found then
    return jsonb_build_object('settled', false, 'reason', 'reservation_not_found');
  end if;

  if usage_row.status = 'settled' then
    return jsonb_build_object('settled', true, 'already_settled', true,
      'actual_units', usage_row.actual_units);
  end if;

  if usage_row.status <> 'reserved'
    or usage_row.created_at < now_time - interval '10 minutes'
  then
    if usage_row.status = 'reserved' then
      update public.ai_usage_events
      set status = 'released', reserved_units = 0, settled_at = now_time
      where id = usage_row.id;
    end if;
    return jsonb_build_object('settled', false, 'reason', 'reservation_expired');
  end if;

  actual := usage_row.input_characters + p_output_characters;
  if actual > usage_row.reserved_units then
    return jsonb_build_object('settled', false, 'reason', 'reservation_exceeded');
  end if;

  update public.ai_usage_events
  set status = 'settled',
      output_characters = p_output_characters,
      reserved_units = 0,
      actual_units = actual,
      settled_at = now_time
  where id = usage_row.id;

  return jsonb_build_object('settled', true, 'actual_units', actual);
end;
$$;

create or replace function public.release_ai_usage(
  p_request_id uuid,
  p_user_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  released_count integer;
begin
  if p_request_id is null or p_user_id is null then
    raise exception 'invalid AI usage release parameters';
  end if;

  update public.ai_usage_events
  set status = 'released', reserved_units = 0, settled_at = clock_timestamp()
  where request_id = p_request_id
    and user_id = p_user_id
    and status = 'reserved';

  get diagnostics released_count = row_count;
  return jsonb_build_object('released', released_count = 1);
end;
$$;

revoke execute on function public.reserve_ai_usage(uuid, uuid, text, integer, integer, integer)
  from public, anon, authenticated;
revoke execute on function public.settle_ai_usage(uuid, uuid, integer)
  from public, anon, authenticated;
revoke execute on function public.release_ai_usage(uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.reserve_ai_usage(uuid, uuid, text, integer, integer, integer) to service_role;
grant execute on function public.settle_ai_usage(uuid, uuid, integer) to service_role;
grant execute on function public.release_ai_usage(uuid, uuid) to service_role;


-- Read-only monthly usage summary for the authenticated dashboard. This RPC
-- intentionally returns aggregates only, never individual usage events.
create or replace function public.get_ai_usage_summary(
  p_user_id uuid,
  p_monthly_limit_units integer
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  now_time timestamptz := clock_timestamp();
  month_start timestamptz;
  month_end timestamptz;
  used_units bigint;
begin
  if p_user_id is null
    or p_monthly_limit_units is null
    or p_monthly_limit_units < 1
    or p_monthly_limit_units > 100000000
  then
    raise exception 'invalid AI usage summary parameters';
  end if;

  month_start := date_trunc('month', now_time at time zone 'UTC') at time zone 'UTC';
  month_end := month_start + interval '1 month';

  perform pg_advisory_xact_lock(
    hashtextextended(p_user_id::text || ':' || month_start::text, 0)
  );

  update public.ai_usage_events
  set status = 'released', reserved_units = 0, settled_at = now_time
  where user_id = p_user_id
    and status = 'reserved'
    and created_at >= month_start
    and created_at < month_end
    and created_at < now_time - interval '10 minutes';

  select coalesce(sum(
    case when status = 'settled' then actual_units
         when status = 'reserved' then reserved_units
         else 0 end
  ), 0)
  into used_units
  from public.ai_usage_events
  where user_id = p_user_id
    and created_at >= month_start
    and created_at < month_end
    and status in ('reserved', 'settled');

  return jsonb_build_object(
    'used_units', used_units,
    'monthly_limit_units', p_monthly_limit_units,
    'remaining_units', greatest(p_monthly_limit_units - used_units, 0),
    'month_start', month_start,
    'month_end', month_end
  );
end;
$$;

revoke execute on function public.get_ai_usage_summary(uuid, integer)
  from public, anon, authenticated;
grant execute on function public.get_ai_usage_summary(uuid, integer) to service_role;

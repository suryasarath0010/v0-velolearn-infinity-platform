-- Server-only subscription state and minimal AI usage accounting.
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
  user_id uuid not null references auth.users(id) on delete cascade,
  task_type text not null check (task_type in ('study_pack')),
  plan_id text not null check (plan_id in ('free', 'plus', 'pro', 'ultra')),
  input_characters integer not null check (input_characters between 1 and 100000),
  output_characters integer not null check (output_characters between 1 and 100000),
  created_at timestamptz not null default now()
);

alter table public.ai_usage_events enable row level security;
revoke all on table public.ai_usage_events from public, anon, authenticated;
grant insert, select on table public.ai_usage_events to service_role;
grant usage, select on sequence public.ai_usage_events_id_seq to service_role;

create index if not exists ai_usage_events_user_created_idx
  on public.ai_usage_events (user_id, created_at desc);

comment on table public.account_subscriptions is
  'Trusted server-maintained subscription state. Never write from browser clients.';
comment on table public.ai_usage_events is
  'Minimal AI usage telemetry; stores counts and plan only, never learner content.';

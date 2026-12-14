-- Run after the entitlements migration in disposable PostgreSQL.
-- The workflow creates auth.users and API roles before applying migrations.
insert into auth.users (id)
values
  ('00000000-0000-0000-0000-0000000000a1'),
  ('00000000-0000-0000-0000-0000000000a2'),
  ('00000000-0000-0000-0000-0000000000bb')
on conflict (id) do nothing;

do $$
declare
  subscriptions_rls boolean;
  usage_rls boolean;
begin
  select c.relrowsecurity into subscriptions_rls
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relname = 'account_subscriptions';

  select c.relrowsecurity into usage_rls
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relname = 'ai_usage_events';

  if subscriptions_rls is distinct from true or usage_rls is distinct from true then
    raise exception 'subscription and usage tables must have RLS enabled';
  end if;

  if has_table_privilege('anon', 'public.account_subscriptions', 'SELECT')
     or has_table_privilege('authenticated', 'public.account_subscriptions', 'SELECT')
     or not has_table_privilege('service_role', 'public.account_subscriptions', 'SELECT')
     or has_table_privilege('service_role', 'public.account_subscriptions', 'INSERT')
     or has_table_privilege('service_role', 'public.account_subscriptions', 'UPDATE')
  then
    raise exception 'subscription table grants are not restricted to server-side reads';
  end if;

  if has_table_privilege('anon', 'public.ai_usage_events', 'SELECT')
     or has_table_privilege('authenticated', 'public.ai_usage_events', 'SELECT')
     or has_table_privilege('service_role', 'public.ai_usage_events', 'SELECT')
     or has_table_privilege('service_role', 'public.ai_usage_events', 'INSERT')
     or has_table_privilege('service_role', 'public.ai_usage_events', 'UPDATE')
  then
    raise exception 'usage ledger must be inaccessible through direct API-role table grants';
  end if;

  if has_function_privilege('anon', 'public.reserve_ai_usage(uuid,uuid,text,integer,integer,integer)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.reserve_ai_usage(uuid,uuid,text,integer,integer,integer)', 'EXECUTE')
     or not has_function_privilege('service_role', 'public.reserve_ai_usage(uuid,uuid,text,integer,integer,integer)', 'EXECUTE')
     or has_function_privilege('anon', 'public.settle_ai_usage(uuid,uuid,integer)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.settle_ai_usage(uuid,uuid,integer)', 'EXECUTE')
     or not has_function_privilege('service_role', 'public.settle_ai_usage(uuid,uuid,integer)', 'EXECUTE')
     or has_function_privilege('anon', 'public.release_ai_usage(uuid,uuid)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.release_ai_usage(uuid,uuid)', 'EXECUTE')
     or not has_function_privilege('service_role', 'public.release_ai_usage(uuid,uuid)', 'EXECUTE')
     or has_function_privilege('anon', 'public.get_ai_usage_summary(uuid,integer)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.get_ai_usage_summary(uuid,integer)', 'EXECUTE')
     or not has_function_privilege('service_role', 'public.get_ai_usage_summary(uuid,integer)', 'EXECUTE')
  then
    raise exception 'AI usage RPC privileges are not restricted to service_role';
  end if;
end
$$;

set role service_role;
do $$
declare
  result jsonb;
  user_one uuid := '00000000-0000-0000-0000-0000000000a1';
  user_two uuid := '00000000-0000-0000-0000-0000000000a2';
  request_one uuid := '10000000-0000-0000-0000-000000000001';
  request_two uuid := '10000000-0000-0000-0000-000000000002';
  request_three uuid := '10000000-0000-0000-0000-000000000003';
  request_four uuid := '20000000-0000-0000-0000-000000000004';
  request_five uuid := '20000000-0000-0000-0000-000000000005';
begin
  result := public.reserve_ai_usage(request_one, user_one, 'free', 40, 60, 100);
  if (result->>'allowed')::boolean is distinct from true then
    raise exception 'first monthly reservation should be allowed: %', result;
  end if;

  result := public.reserve_ai_usage(request_two, user_one, 'free', 1, 1, 100);
  if (result->>'allowed')::boolean is distinct from false
     or result->>'reason' is distinct from 'monthly_limit'
  then
    raise exception 'concurrent over-budget reservation should be denied: %', result;
  end if;

  result := public.settle_ai_usage(request_one, user_one, 20);
  if (result->>'settled')::boolean is distinct from true
     or (result->>'actual_units')::integer is distinct from 60
  then
    raise exception 'settlement should charge input plus actual output: %', result;
  end if;

  result := public.settle_ai_usage(request_one, user_one, 20);
  if (result->>'settled')::boolean is distinct from true
     or (result->>'already_settled')::boolean is distinct from true
  then
    raise exception 'settlement retries must be idempotent: %', result;
  end if;

  result := public.reserve_ai_usage(request_three, user_one, 'free', 20, 20, 100);
  if (result->>'allowed')::boolean is distinct from true then
    raise exception 'reservation should allow exact monthly boundary: %', result;
  end if;

  result := public.release_ai_usage(request_three, user_one);
  if (result->>'released')::boolean is distinct from true then
    raise exception 'unused reservation should be released: %', result;
  end if;

  result := public.get_ai_usage_summary(user_one, 100);
  if (result->>'used_units')::integer is distinct from 60
     or (result->>'monthly_limit_units')::integer is distinct from 100
     or (result->>'remaining_units')::integer is distinct from 40
     or result->>'month_start' is null
     or result->>'month_end' is null
  then
    raise exception 'monthly usage summary must return aggregate settled usage: %', result;
  end if;

  result := public.reserve_ai_usage(request_four, user_two, 'free', 10, 90, 100);
  if (result->>'allowed')::boolean is distinct from true then
    raise exception 'second account reservation should be independent: %', result;
  end if;

  result := public.release_ai_usage(request_four, user_two);
  if (result->>'released')::boolean is distinct from true then
    raise exception 'second account reservation should release: %', result;
  end if;

  result := public.reserve_ai_usage(request_five, user_two, 'free', 50, 50, 100);
  if (result->>'allowed')::boolean is distinct from true then
    raise exception 'released reservation must restore monthly allowance: %', result;
  end if;
end
$$;
reset role;

create table if not exists public.security_rate_limits (
  bucket_key text primary key,
  window_started_at timestamptz not null,
  request_count integer not null default 0 check (request_count >= 0)
);

alter table public.security_rate_limits enable row level security;
revoke all on table public.security_rate_limits from public, anon, authenticated, service_role;
create index if not exists security_rate_limits_window_started_at_idx
  on public.security_rate_limits (window_started_at);

create or replace function public.consume_security_rate_limit(
  p_bucket_key text,
  p_limit integer,
  p_window_seconds integer
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  now_time timestamptz := clock_timestamp();
  window_start timestamptz;
  request_count integer;
begin
  if p_bucket_key is null or length(p_bucket_key) = 0
    or length(p_bucket_key) > 256
    or p_bucket_key !~ '^(neural-engine|account-delete|benchmark-role):[A-Za-z0-9_-]{1,128}$'
    or p_limit is null or p_limit < 1 or p_limit > 1000
    or p_window_seconds is null or p_window_seconds < 1 or p_window_seconds > 86400
  then
    raise exception 'invalid rate-limit parameters';
  end if;

  delete from public.security_rate_limits
  where window_started_at < now_time - interval '7 days';

  insert into public.security_rate_limits (
    bucket_key,
    window_started_at,
    request_count
  )
  values (p_bucket_key, now_time, 1)
  on conflict (bucket_key) do update
    set
      window_started_at = case
        when public.security_rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= now_time
        then now_time
        else public.security_rate_limits.window_started_at
      end,
      request_count = case
        when public.security_rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= now_time
        then 1
        else public.security_rate_limits.request_count + 1
      end
  returning
    public.security_rate_limits.window_started_at,
    public.security_rate_limits.request_count
  into window_start, request_count;

  return jsonb_build_object(
    'allowed', request_count <= p_limit,
    'remaining', greatest(p_limit - request_count, 0),
    'retry_after_seconds',
      case
        when request_count <= p_limit then 0
        else greatest(
          ceil(extract(epoch from (window_start + make_interval(secs => p_window_seconds) - now_time)))::integer,
          1
        )
      end
  );
end;
$$;

revoke execute on function public.consume_security_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_security_rate_limit(text, integer, integer) to service_role;

      and p_bucket_key !~ '^benchmark-role:[A-Za-z0-9_-]{1,128}
    or p_limit is null or p_limit < 1 or p_limit > 1000
    or p_window_seconds is null or p_window_seconds < 1 or p_window_seconds > 86400
  then
    raise exception 'invalid rate-limit parameters';
  end if;

  delete from public.security_rate_limits
  where window_started_at < now_time - interval '7 days';

  insert into public.security_rate_limits (
    bucket_key,
    window_started_at,
    request_count
  )
  values (p_bucket_key, now_time, 1)
  on conflict (bucket_key) do update
    set
      window_started_at = case
        when public.security_rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= now_time
        then now_time
        else public.security_rate_limits.window_started_at
      end,
      request_count = case
        when public.security_rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= now_time
        then 1
        else public.security_rate_limits.request_count + 1
      end
  returning
    public.security_rate_limits.window_started_at,
    public.security_rate_limits.request_count
  into window_start, request_count;

  return jsonb_build_object(
    'allowed', request_count <= p_limit,
    'remaining', greatest(p_limit - request_count, 0),
    'retry_after_seconds',
      case
        when request_count <= p_limit then 0
        else greatest(
          ceil(extract(epoch from (window_start + make_interval(secs => p_window_seconds) - now_time)))::integer,
          1
        )
      end
  );
end;
$$;

revoke execute on function public.consume_security_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_security_rate_limit(text, integer, integer) to service_role;

    or p_limit is null or p_limit < 1 or p_limit > 1000
    or p_window_seconds is null or p_window_seconds < 1 or p_window_seconds > 86400
  then
    raise exception 'invalid rate-limit parameters';
  end if;

  delete from public.security_rate_limits
  where window_started_at < now_time - interval '7 days';

  insert into public.security_rate_limits (
    bucket_key,
    window_started_at,
    request_count
  )
  values (p_bucket_key, now_time, 1)
  on conflict (bucket_key) do update
    set
      window_started_at = case
        when public.security_rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= now_time
        then now_time
        else public.security_rate_limits.window_started_at
      end,
      request_count = case
        when public.security_rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= now_time
        then 1
        else public.security_rate_limits.request_count + 1
      end
  returning
    public.security_rate_limits.window_started_at,
    public.security_rate_limits.request_count
  into window_start, request_count;

  return jsonb_build_object(
    'allowed', request_count <= p_limit,
    'remaining', greatest(p_limit - request_count, 0),
    'retry_after_seconds',
      case
        when request_count <= p_limit then 0
        else greatest(
          ceil(extract(epoch from (window_start + make_interval(secs => p_window_seconds) - now_time)))::integer,
          1
        )
      end
  );
end;
$$;

revoke execute on function public.consume_security_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_security_rate_limit(text, integer, integer) to service_role;

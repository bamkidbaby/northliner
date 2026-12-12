create table public.rate_limits (
  key text not null,
  created_at timestamptz not null default now()
);
create index on public.rate_limits (key, created_at);
alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;
grant select, insert, delete on public.rate_limits to service_role;

create function public.check_rate_limit(p_key text, p_limit int, p_window_seconds int)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  -- Stops simultaneous requests from slipping past the limit.
  perform pg_advisory_xact_lock(hashtext(p_key));

  delete from public.rate_limits
  where created_at < now() - interval '1 day';

  if (select count(*) from public.rate_limits
      where key = p_key
        and created_at > now() - make_interval(secs => p_window_seconds)) >= p_limit then
    return false;
  end if;

  insert into public.rate_limits (key) values (p_key);
  return true;
end;
$$;

revoke all on function public.check_rate_limit(text, int, int) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, int, int) to service_role;
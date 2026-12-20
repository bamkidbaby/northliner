create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'new'
    check (status in ('new', 'contacted', 'confirmed', 'cancelled')),
  journey_type text not null,
  vehicle text not null,
  pickup text not null,
  destination text not null,
  travel_date date not null,
  travel_time time not null,
  passengers smallint not null check (passengers between 1 and 14),
  name text not null,
  phone text not null,
  email text not null,
  notes text
);

-- RLS on with no policies: the public (publishable) key cannot read or write.
-- Only the server, using the secret key, can access this table.
alter table public.bookings enable row level security;
revoke all on public.bookings from anon, authenticated;
grant select, insert, update, delete on public.bookings to service_role;


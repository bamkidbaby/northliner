-- =====================================================================
-- Northline: roles (client / driver / admin), booking lifecycle,
-- reference codes, drivers, assignments, customer tracking.
--
-- Replaces the earlier draft migration. Run it once, on a database that
-- has NOT run that draft.
--
-- ASSUMPTIONS (adjust before running):
--   * public.bookings exists with `email` and `phone` columns, and your
--     booking form already has an anonymous INSERT policy (left untouched).
--   * `bookings` has no existing `reference` or `customer_id`. An existing
--     text `status` column is converted to the enum (see section 2).
--   * Safe to re-run if an earlier attempt failed part-way.
--   * Your fleet table's name is unknown, so assignments.vehicle_id has no
--     foreign key yet (see the note on assignments).
--   * Your admin dashboard currently decides who is an admin some other way
--     (e.g. an email allowlist). After this migration, admin = a profile
--     with role 'admin'. Point the dashboard guard at that.
-- =====================================================================

create extension if not exists btree_gist with schema extensions;

-- ---------------------------------------------------------------------
-- 1. Profiles and roles
--    The role lives here, NOT in user_metadata (users can edit that).
-- ---------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('client', 'driver', 'admin');
  end if;
end $$;

create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  role       public.user_role not null default 'client',
  full_name  text,
  phone      text,
  created_at timestamptz not null default now()
);

-- Every new auth user gets a 'client' profile. Role is never taken from
-- anything the user supplies.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    coalesce(new.phone, new.raw_user_meta_data ->> 'phone')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profiles for users that already exist (e.g. your own login).
insert into public.profiles (id)
select u.id from auth.users u
on conflict (id) do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
     where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

-- Only admins (or the service role / SQL editor) can change a role.
create or replace function public.profiles_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.id := old.id;
  if new.role is distinct from old.role
     and (select auth.uid()) is not null
     and not public.is_admin() then
    raise exception 'Only an admin can change a role';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard
  before update on public.profiles
  for each row execute function public.profiles_guard();

-- ---------------------------------------------------------------------
-- 2. Booking statuses, reference code, owner, updated_at
-- ---------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'booking_status') then
    -- 'new' and 'contacted' keep the vocabulary the admin dashboard already uses.
    create type public.booking_status as enum (
      'new',          -- received from the form
      'contacted',    -- team has reached out to the customer
      'confirmed',    -- accepted by the team
      'assigned',     -- driver (and vehicle) allocated
      'en_route',     -- driver is on the way to pickup
      'arrived',      -- driver is at the pickup point
      'in_progress',  -- passenger picked up, trip under way
      'completed',
      'cancelled'
    );
  elsif not exists (
    select 1 from pg_enum e join pg_type t on t.oid = e.enumtypid
     where t.typname = 'booking_status' and e.enumlabel = 'new'
  ) then
    raise exception
      'A booking_status type from an earlier failed run is still present. Clean it up first: drop table if exists public.booking_status_events cascade; drop type if exists public.booking_status cascade; then run this file again.';
  end if;
end $$;

-- If bookings already has a `status` column (e.g. plain text from the first
-- version of the form), convert it to the enum instead of adding a new one.
-- Known old values are mapped; anything unrecognised becomes 'new'.
-- Check what you have first:
--   select status, count(*) from public.bookings group by 1;
do $$
declare
  v_udt text;
  r     record;
begin
  select c.udt_name into v_udt
    from information_schema.columns c
   where c.table_schema = 'public'
     and c.table_name   = 'bookings'
     and c.column_name  = 'status';

  if v_udt is null then
    alter table public.bookings
      add column status public.booking_status not null default 'new';

  elsif v_udt <> 'booking_status' then
    -- Triggers from a partial earlier run would block the type change;
    -- they are recreated further down.
    drop trigger if exists bookings_log_status  on public.bookings;
    drop trigger if exists bookings_before_write on public.bookings;

    -- Old CHECK constraints that mention status (e.g. status in ('new', ...))
    -- compare against text and would break the conversion.
    for r in
      select conname
        from pg_constraint
       where conrelid = 'public.bookings'::regclass
         and contype  = 'c'
         and pg_get_constraintdef(oid) ilike '%status%'
    loop
      execute format('alter table public.bookings drop constraint %I', r.conname);
    end loop;

    alter table public.bookings alter column status drop default;
    alter table public.bookings
      alter column status type public.booking_status
      using (
        case lower(trim(status::text))
          when 'new'         then 'new'
          when 'pending'     then 'new'
          when 'contacted'   then 'contacted'
          when 'confirmed'   then 'confirmed'
          when 'assigned'    then 'assigned'
          when 'completed'   then 'completed'
          when 'done'        then 'completed'
          when 'cancelled'   then 'cancelled'
          when 'canceled'    then 'cancelled'
          else 'new'
        end
      )::public.booking_status;
    alter table public.bookings alter column status set default 'new';
    alter table public.bookings alter column status set not null;
  end if;
end $$;

alter table public.bookings
  add column if not exists reference   text,
  add column if not exists customer_id uuid references auth.users (id) on delete set null,
  add column if not exists updated_at  timestamptz not null default now();

create or replace function public.generate_booking_reference()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  -- No 0/O/1/I so codes are easy to read out over the phone.
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  ref text;
  i   int;
begin
  loop
    ref := 'NL-';
    for i in 1..6 loop
      ref := ref || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.bookings where reference = ref);
  end loop;
  return ref;
end;
$$;

-- Backfill existing rows, then lock the column down.
update public.bookings
   set reference = public.generate_booking_reference()
 where reference is null;

alter table public.bookings alter column reference set not null;
create unique index if not exists bookings_reference_key on public.bookings (reference);
create index if not exists bookings_customer_idx on public.bookings (customer_id);
create index if not exists bookings_email_idx on public.bookings (lower(email));

create or replace function public.bookings_before_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.reference is null then
      new.reference := public.generate_booking_reference();
    end if;
    -- Owner can't be spoofed: signed-in users own what they create,
    -- anonymous inserts are always guest bookings. The service role
    -- (your Server Action) may set customer_id explicitly.
    if (select auth.uid()) is not null then
      new.customer_id := (select auth.uid());
    elsif coalesce((select auth.role()), '') = 'anon' then
      new.customer_id := null;
    end if;
  else
    new.reference := old.reference;
    if old.customer_id is not null then
      new.customer_id := old.customer_id;
    end if;
    -- Completed and cancelled are final.
    if old.status in ('completed', 'cancelled') and new.status <> old.status then
      raise exception 'Booking % is % and cannot change status', old.reference, old.status;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists bookings_before_write on public.bookings;
create trigger bookings_before_write
  before insert or update on public.bookings
  for each row execute function public.bookings_before_write();

-- ---------------------------------------------------------------------
-- 3. Status history (customer timeline, status emails)
-- ---------------------------------------------------------------------
create table if not exists public.booking_status_events (
  id         uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  status     public.booking_status not null,
  note       text,
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists booking_status_events_booking_idx
  on public.booking_status_events (booking_id, created_at);

create or replace function public.log_booking_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.booking_status_events (booking_id, status, created_by)
    values (new.id, new.status, (select auth.uid()));
  end if;
  return new;
end;
$$;

drop trigger if exists bookings_log_status on public.bookings;
create trigger bookings_log_status
  after insert or update of status on public.bookings
  for each row execute function public.log_booking_status();

-- One starting event for bookings that existed before this migration.
insert into public.booking_status_events (booking_id, status, created_at)
select b.id, b.status, b.created_at
  from public.bookings b
 where not exists (
   select 1 from public.booking_status_events e where e.booking_id = b.id
 );

-- ---------------------------------------------------------------------
-- 4. Drivers (linked to a login once the admin invites them)
-- ---------------------------------------------------------------------
create table if not exists public.drivers (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid unique references auth.users (id) on delete set null,
  full_name  text not null,
  phone      text,
  active     boolean not null default true,
  notes      text,
  created_at timestamptz not null default now()
);

create or replace function public.current_driver_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select id from public.drivers
   where user_id = (select auth.uid()) and active
   limit 1;
$$;

revoke all on function public.current_driver_id() from public, anon;
grant execute on function public.current_driver_id() to authenticated, service_role;

-- Invite flow: the Server Action creates the auth user with the service
-- key, then (as the signed-in admin) calls this to link it and set the role.
create or replace function public.link_driver_user(p_driver_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Not authorised';
  end if;
  update public.drivers set user_id = p_user_id where id = p_driver_id;
  if not found then
    raise exception 'Driver not found';
  end if;
  update public.profiles set role = 'driver' where id = p_user_id;
end;
$$;

revoke all on function public.link_driver_user(uuid, uuid) from public, anon;
grant execute on function public.link_driver_user(uuid, uuid) to authenticated;

-- ---------------------------------------------------------------------
-- 5. Assignments (one active per booking, no double-booking)
--
-- vehicle_id has no foreign key because the fleet table's name isn't known
-- here. Once confirmed, add:
--   alter table public.assignments
--     add constraint assignments_vehicle_fk
--     foreign key (vehicle_id) references public.<fleet_table> (id);
-- ---------------------------------------------------------------------
create table if not exists public.assignments (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid not null references public.bookings (id) on delete cascade,
  driver_id   uuid not null references public.drivers (id),
  vehicle_id  uuid,
  starts_at   timestamptz not null,
  ends_at     timestamptz not null,
  released_at timestamptz,
  created_at  timestamptz not null default now(),
  created_by  uuid references auth.users (id) on delete set null default auth.uid(),
  constraint assignments_time_order check (ends_at > starts_at)
);

create unique index if not exists assignments_one_active_per_booking
  on public.assignments (booking_id) where released_at is null;

alter table public.assignments
  drop constraint if exists assignments_no_driver_overlap;
alter table public.assignments
  add constraint assignments_no_driver_overlap
  exclude using gist (
    driver_id extensions.gist_uuid_ops with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (released_at is null);

alter table public.assignments
  drop constraint if exists assignments_no_vehicle_overlap;
alter table public.assignments
  add constraint assignments_no_vehicle_overlap
  exclude using gist (
    vehicle_id extensions.gist_uuid_ops with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (released_at is null and vehicle_id is not null);

create index if not exists assignments_driver_time_idx
  on public.assignments (driver_id, starts_at);

-- ---------------------------------------------------------------------
-- 6. assign_driver(): atomic assign / reassign (admin only)
--    Overlaps raise SQLSTATE 23P01 (exclusion_violation): catch it in the
--    Server Action and show "driver or vehicle unavailable".
-- ---------------------------------------------------------------------
create or replace function public.assign_driver(
  p_booking_id uuid,
  p_driver_id  uuid,
  p_vehicle_id uuid,
  p_starts_at  timestamptz,
  p_ends_at    timestamptz
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_assignment_id uuid;
  v_status public.booking_status;
begin
  if not public.is_admin() then
    raise exception 'Not authorised';
  end if;

  if not exists (select 1 from public.drivers where id = p_driver_id and active) then
    raise exception 'Driver not found or inactive';
  end if;

  select status into v_status from public.bookings where id = p_booking_id for update;
  if v_status is null then
    raise exception 'Booking not found';
  end if;
  if v_status not in ('new', 'contacted', 'confirmed', 'assigned') then
    raise exception 'Cannot assign a booking that is %', v_status;
  end if;

  update public.assignments
     set released_at = now()
   where booking_id = p_booking_id and released_at is null;

  insert into public.assignments (booking_id, driver_id, vehicle_id, starts_at, ends_at)
  values (p_booking_id, p_driver_id, p_vehicle_id, p_starts_at, p_ends_at)
  returning id into v_assignment_id;

  update public.bookings set status = 'assigned' where id = p_booking_id;

  return v_assignment_id;
end;
$$;

revoke all on function public.assign_driver(uuid, uuid, uuid, timestamptz, timestamptz)
  from public, anon;
grant execute on function public.assign_driver(uuid, uuid, uuid, timestamptz, timestamptz)
  to authenticated;

-- ---------------------------------------------------------------------
-- 7. Driver functions
--    Drivers get NO direct access to bookings. They list their trips and
--    move them forward one step at a time through these two functions.
-- ---------------------------------------------------------------------
-- Returns each booking as JSON with sensitive keys removed. This is a
-- denylist, so once your bookings schema is final, consider switching it to
-- an explicit column list so a column added later can't leak.
create or replace function public.driver_trips()
returns table (
  assignment_id uuid,
  booking       jsonb,
  starts_at     timestamptz,
  ends_at       timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select a.id,
         to_jsonb(b) - 'email' - 'customer_id' - 'internal_notes',
         a.starts_at,
         a.ends_at
    from public.assignments a
    join public.bookings b on b.id = a.booking_id
   where a.driver_id = public.current_driver_id()
     and a.released_at is null
     and b.status <> 'cancelled'
     and a.starts_at >= now() - interval '2 days'
   order by a.starts_at;
$$;

revoke all on function public.driver_trips() from public, anon;
grant execute on function public.driver_trips() to authenticated;

create or replace function public.driver_set_status(
  p_booking_id uuid,
  p_status     public.booking_status
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_driver uuid := public.current_driver_id();
  v_cur    public.booking_status;
begin
  if v_driver is null then
    raise exception 'Not a driver';
  end if;

  select b.status into v_cur
    from public.bookings b
    join public.assignments a
      on a.booking_id = b.id and a.released_at is null and a.driver_id = v_driver
   where b.id = p_booking_id
     for update of b;

  if v_cur is null then
    raise exception 'Booking is not assigned to you';
  end if;

  if not (
       (v_cur = 'assigned'    and p_status = 'en_route')
    or (v_cur = 'en_route'    and p_status = 'arrived')
    or (v_cur = 'arrived'     and p_status = 'in_progress')
    or (v_cur = 'in_progress' and p_status = 'completed')
  ) then
    raise exception 'Invalid status step from % to %', v_cur, p_status;
  end if;

  update public.bookings set status = p_status where id = p_booking_id;
end;
$$;

revoke all on function public.driver_set_status(uuid, public.booking_status) from public, anon;
grant execute on function public.driver_set_status(uuid, public.booking_status) to authenticated;

-- ---------------------------------------------------------------------
-- 8. Client functions: attach earlier guest bookings to a new account
--    Only bookings whose email matches the account's CONFIRMED email.
--    Call it after sign-in / sign-up.
-- ---------------------------------------------------------------------
create or replace function public.claim_guest_bookings()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := (select auth.uid());
  v_email text;
  v_count integer;
begin
  if v_uid is null then
    raise exception 'Not signed in';
  end if;

  select email into v_email
    from auth.users
   where id = v_uid and email_confirmed_at is not null;

  if v_email is null then
    return 0;
  end if;

  update public.bookings
     set customer_id = v_uid
   where customer_id is null and lower(email) = lower(v_email);

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function public.claim_guest_bookings() from public, anon;
grant execute on function public.claim_guest_bookings() to authenticated;

-- ---------------------------------------------------------------------
-- 9. Guest tracking lookup
--    Callable ONLY by the service role, i.e. from a Server Action using the
--    server-only key. Rate-limit that action. Returns status fields only.
--    Phone matching compares the last 10 digits so +234 / 0 prefixes match.
-- ---------------------------------------------------------------------
create or replace function public.track_booking(p_reference text, p_contact text)
returns table (
  reference  text,
  status     public.booking_status,
  created_at timestamptz,
  updated_at timestamptz,
  timeline   jsonb
)
language sql
stable
security definer
set search_path = ''
as $$
  with digits as (
    select right(regexp_replace(coalesce(p_contact, ''), '\D', '', 'g'), 10) as d
  )
  select b.reference,
         b.status,
         b.created_at,
         b.updated_at,
         coalesce(
           (select jsonb_agg(jsonb_build_object('status', e.status, 'at', e.created_at)
                             order by e.created_at)
              from public.booking_status_events e
             where e.booking_id = b.id),
           '[]'::jsonb
         ) as timeline
    from public.bookings b, digits
   where b.reference = upper(trim(p_reference))
     and (
       lower(b.email) = lower(trim(p_contact))
       or (
         length(digits.d) >= 7
         and right(regexp_replace(coalesce(b.phone, ''), '\D', '', 'g'), 10) = digits.d
       )
     )
   limit 1;
$$;

revoke all on function public.track_booking(text, text) from public, anon, authenticated;
grant execute on function public.track_booking(text, text) to service_role;

-- ---------------------------------------------------------------------
-- 10. Row level security. No public read anywhere.
-- ---------------------------------------------------------------------
alter table public.profiles              enable row level security;
alter table public.drivers               enable row level security;
alter table public.assignments           enable row level security;
alter table public.booking_status_events enable row level security;

-- profiles: own row or admin. Role changes are blocked for non-admins by
-- the profiles_guard trigger. Rows are created by the signup trigger.
drop policy if exists "read own profile or admin" on public.profiles;
create policy "read own profile or admin" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "update own profile or admin" on public.profiles;
create policy "update own profile or admin" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()))
  with check (id = (select auth.uid()) or (select public.is_admin()));

-- drivers: admins manage; a driver reads their own row.
drop policy if exists "admins manage drivers" on public.drivers;
create policy "admins manage drivers" on public.drivers
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "driver reads own row" on public.drivers;
create policy "driver reads own row" on public.drivers
  for select to authenticated
  using (user_id = (select auth.uid()));

-- assignments: admins manage; a driver reads their own.
drop policy if exists "admins manage assignments" on public.assignments;
create policy "admins manage assignments" on public.assignments
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "driver reads own assignments" on public.assignments;
create policy "driver reads own assignments" on public.assignments
  for select to authenticated
  using (driver_id = (select public.current_driver_id()));

-- bookings: keep your existing anonymous INSERT policy (booking form).
-- Admins read and update everything; clients read only their own.
drop policy if exists "admins read bookings" on public.bookings;
create policy "admins read bookings" on public.bookings
  for select to authenticated
  using ((select public.is_admin()));

drop policy if exists "admins update bookings" on public.bookings;
create policy "admins update bookings" on public.bookings
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "clients read own bookings" on public.bookings;
create policy "clients read own bookings" on public.bookings
  for select to authenticated
  using (customer_id = (select auth.uid()));

-- status events: admins read all; clients read the timeline of their own bookings.
drop policy if exists "admins read status events" on public.booking_status_events;
create policy "admins read status events" on public.booking_status_events
  for select to authenticated
  using ((select public.is_admin()));

drop policy if exists "clients read own status events" on public.booking_status_events;
create policy "clients read own status events" on public.booking_status_events
  for select to authenticated
  using (exists (
    select 1 from public.bookings b
     where b.id = booking_id and b.customer_id = (select auth.uid())
  ));

-- ---------------------------------------------------------------------
-- To make yourself an admin: sign up / log in once so a profile exists,
-- then run this in the SQL editor with your own auth user id:
--   update public.profiles set role = 'admin' where id = '<your-auth-user-uuid>';
-- ---------------------------------------------------------------------

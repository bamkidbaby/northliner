-- =====================================================================
-- Northline: pickup and drop-off coordinates for the map location picker.
--
-- Your existing text address columns stay exactly as they are and remain
-- the display address. These new columns are all optional, so a booking
-- typed by hand (no map pin) is still valid.
--
-- Coordinates are checked for valid ranges here. The "is this inside
-- Nigeria" check belongs in the Server Action, so the database doesn't
-- need a migration if you ever serve another country.
-- Safe to re-run.
-- =====================================================================

alter table public.bookings
  add column if not exists pickup_lat   double precision,
  add column if not exists pickup_lng   double precision,
  add column if not exists dropoff_lat  double precision,
  add column if not exists dropoff_lng  double precision,
  add column if not exists pickup_note  text,   -- landmark / directions for the driver
  add column if not exists dropoff_note text;

alter table public.bookings
  drop constraint if exists bookings_pickup_coords_check;
alter table public.bookings
  add constraint bookings_pickup_coords_check check (
    (pickup_lat is null and pickup_lng is null)
    or (
      pickup_lat is not null and pickup_lng is not null
      and pickup_lat between -90 and 90
      and pickup_lng between -180 and 180
    )
  );

alter table public.bookings
  drop constraint if exists bookings_dropoff_coords_check;
alter table public.bookings
  add constraint bookings_dropoff_coords_check check (
    (dropoff_lat is null and dropoff_lng is null)
    or (
      dropoff_lat is not null and dropoff_lng is not null
      and dropoff_lat between -90 and 90
      and dropoff_lng between -180 and 180
    )
  );

-- Keep the free-text notes to a sensible size.
alter table public.bookings
  drop constraint if exists bookings_location_notes_length;
alter table public.bookings
  add constraint bookings_location_notes_length check (
    char_length(coalesce(pickup_note, '')) <= 300
    and char_length(coalesce(dropoff_note, '')) <= 300
  );

-- Nothing else to change:
--  * RLS is unchanged: no public read, admins read everything, clients read
--    their own bookings, drivers get trips through driver_trips().
--  * driver_trips() returns the whole booking row (minus the hidden columns),
--    so drivers automatically receive the coordinates and notes.

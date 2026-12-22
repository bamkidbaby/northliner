-- =====================================================================
-- Northline: complete addresses for the team and the driver.
--
-- Customers see a short address in the form ("Eko Hotels & Suites,
-- Victoria Island, Lagos"). The complete address, with postcode, local
-- government area and country, is saved here instead. driver_trips()
-- returns the whole booking row as JSON, so drivers receive these columns
-- automatically.
--
-- Run 20261220130000_booking_locations.sql FIRST if you haven't already:
-- it adds the coordinate columns this builds on.
-- =====================================================================

alter table public.bookings
  add column if not exists pickup_full_address      text,
  add column if not exists destination_full_address text;

-- Make the API pick up the new columns straight away. Without this, inserts
-- can fail with "Could not find the ... column of 'bookings' in the schema
-- cache" for a short while after a migration.
notify pgrst, 'reload schema';

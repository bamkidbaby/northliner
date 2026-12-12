-- Northline content: run once in the Supabase SQL editor.
begin;

create table public.services (
  slug        text primary key,
  title       text not null,
  short_title text not null,
  description text not null,
  image       text not null,
  benefits    text[] not null default '{}',
  sort_order  int not null default 0
);

create table public.fleet (
  slug        text primary key,
  name        text not null,
  category    text not null,
  passengers  int not null check (passengers > 0),
  luggage     int not null check (luggage >= 0),
  image       text not null,
  description text not null,
  features    text[] not null default '{}',
  sort_order  int not null default 0
);

create table public.locations (
  name       text primary key,
  sort_order int not null default 0
);

create table public.testimonials (
  id         bigint generated always as identity primary key,
  quote      text not null,
  name       text not null,
  role       text not null,
  location   text not null,
  sort_order int not null default 0
);

-- Single-row table
create table public.contact (
  id         boolean primary key default true check (id),
  phone      text not null,
  phone_href text not null,
  email      text not null,
  email_href text not null,
  address    text not null
);

-- Public read-only access: the grant exposes the table, RLS limits what is allowed

alter table public.services enable row level security;
revoke all on public.services from anon, authenticated;
grant select on public.services to anon, authenticated;
create policy "Public read" on public.services for select to anon, authenticated using (true);

alter table public.fleet enable row level security;
revoke all on public.fleet from anon, authenticated;
grant select on public.fleet to anon, authenticated;
create policy "Public read" on public.fleet for select to anon, authenticated using (true);

alter table public.locations enable row level security;
revoke all on public.locations from anon, authenticated;
grant select on public.locations to anon, authenticated;
create policy "Public read" on public.locations for select to anon, authenticated using (true);

alter table public.testimonials enable row level security;
revoke all on public.testimonials from anon, authenticated;
grant select on public.testimonials to anon, authenticated;
create policy "Public read" on public.testimonials for select to anon, authenticated using (true);

alter table public.contact enable row level security;
revoke all on public.contact from anon, authenticated;
grant select on public.contact to anon, authenticated;
create policy "Public read" on public.contact for select to anon, authenticated using (true);

-- Seed data
insert into public.services (slug, title, short_title, description, image, benefits, sort_order) values
  ('airport-transfers', 'Airport Transfers', 'Airport', 'Effortless, timed transfers between airports, hotels, homes, and offices—planned around your flight, not left to chance.', 'https://images.unsplash.com/photo-1556388158-158ea5ccacbd?auto=format&fit=crop&w=1400&q=85', array['Flight-aware scheduling', 'Meet-and-greet available', 'Fixed, transparent quotes'], 1),
  ('executive-chauffeur', 'Executive Chauffeur', 'Chauffeur', 'Private, discreet transportation for leaders and guests who expect every detail to be handled with precision.', 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1400&q=85', array['Vetted professional chauffeurs', 'Quiet, considered service', 'On-demand or by arrangement'], 2),
  ('corporate-mobility', 'Corporate Mobility', 'Corporate', 'A dependable mobility partner for organisations moving teams, clients, and leadership across the country.', 'https://images.unsplash.com/photo-1516738901171-8eb4fc13bd20?auto=format&fit=crop&w=1400&q=85', array['Centralised billing', 'Dedicated support', 'Flexible account solutions'], 3),
  ('intercity-travel', 'Intercity Travel', 'Intercity', 'Make the distance part of the experience with comfortable, carefully managed journeys between major destinations.', 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85', array['Door-to-door comfort', 'Planned rest stops', 'Experienced long-distance drivers'], 4),
  ('event-transportation', 'Event Transportation', 'Events', 'Thoughtful logistics for conferences, private celebrations, launches, and occasions that need to run exactly on time.', 'https://images.unsplash.com/photo-1474692295473-66ba4d54e0d3?auto=format&fit=crop&w=1400&q=85', array['Guest movement planning', 'On-site coordination', 'Scalable vehicle allocation'], 5),
  ('group-transport', 'Group Transport', 'Groups', 'Comfortable, coordinated travel for teams, families, and groups without compromising the quality of the journey.', 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1400&q=85', array['Executive vans and shuttles', 'Single-point coordination', 'Flexible group itineraries'], 6);

insert into public.fleet (slug, name, category, passengers, luggage, image, description, features, sort_order) values
  ('executive-sedan', 'Executive Sedan', 'For focused, individual travel', 3, 2, 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1400&q=85', 'An understated, impeccably maintained sedan for airport runs, executive meetings, and arrivals that matter.', array['Leather-appointed interior', 'Climate control', 'Complimentary bottled water', 'Phone charging'], 1),
  ('luxury-suv', 'Luxury SUV', 'Space with a composed presence', 5, 4, 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1400&q=85', 'A spacious premium SUV that brings comfort and confidence to family journeys, VIP movements, and longer distances.', array['Elevated seating', 'Generous luggage space', 'Quiet cabin', 'All-weather capability'], 2),
  ('premium-van', 'Premium Van', 'Effortless travel for small groups', 7, 6, 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1400&q=85', 'A refined solution for families, visiting teams, and airport groups who value shared comfort and room to settle in.', array['Executive seating', 'Sliding-door access', 'Rear luggage compartment', 'Group itinerary support'], 3),
  ('executive-shuttle', 'Executive Shuttle', 'Coordinated movement at scale', 14, 10, 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1400&q=85', 'A professional, dependable shuttle for conferences, employee transportation, and the moments a group needs to move as one.', array['Up to 14 passengers', 'Event-ready scheduling', 'Comfortable high-back seating', 'Coordinated dispatch'], 4);

insert into public.locations (name, sort_order) values
  ('Lagos', 1),
  ('Abuja', 2),
  ('Ibadan', 3),
  ('Port Harcourt', 4),
  ('Benin', 5),
  ('Abeokuta', 6),
  ('Intercity', 7);

insert into public.testimonials (quote, name, role, location, sort_order) values
  ('Professional from booking to arrival. Everything felt effortless.', 'Tomi Adeyemi', 'Executive Assistant, Aster & Co.', 'Lagos', 1),
  ('The level of coordination for our team movement was exceptional.', 'Dayo Ogunleye', 'Operations Director, Arcwell', 'Abuja', 2),
  ('Quiet, punctual and considered. Exactly the service we needed.', 'Efe Okoro', 'Private Client', 'Port Harcourt', 3);

insert into public.contact (phone, phone_href, email, email_href, address) values
  ('+234 809 000 2400', 'tel:+2348090002400', 'journeys@northline.ng', 'mailto:journeys@northline.ng', '12 Admiralty Way, Lekki Phase 1, Lagos');

commit;
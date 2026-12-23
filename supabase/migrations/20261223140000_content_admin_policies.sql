-- One admin check everywhere: profiles.role = 'admin' through public.is_admin().
-- Leaves the admin_users table in place.

begin;

drop policy if exists "admins manage content" on public.fleet;
create policy "admins manage content" on public.fleet
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "admins manage content" on public.services;
create policy "admins manage content" on public.services
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "admins manage content" on public.testimonials;
create policy "admins manage content" on public.testimonials
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "admins upload media" on storage.objects;
create policy "admins upload media" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));

-- Duplicates of the "public read content" policies.
drop policy if exists "Public read" on public.fleet;
drop policy if exists "Public read" on public.services;
drop policy if exists "Public read" on public.testimonials;

commit;

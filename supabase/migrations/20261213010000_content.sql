alter table public.testimonials
  add column if not exists id uuid not null default gen_random_uuid();
create unique index if not exists testimonials_id_key on public.testimonials (id);

do $$
declare t text;
begin
  foreach t in array array['fleet', 'services', 'testimonials'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke insert, update, delete on public.%I from anon', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);

    execute format('drop policy if exists "public read content" on public.%I', t);
    execute format('create policy "public read content" on public.%I for select to anon, authenticated using (true)', t);

    execute format('drop policy if exists "admins manage content" on public.%I', t);
    execute format(
      'create policy "admins manage content" on public.%I for all to authenticated
       using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
       with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())))', t);
  end loop;
end $$;

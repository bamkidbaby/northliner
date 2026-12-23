alter table public.fleet
  add column if not exists id uuid not null default gen_random_uuid();

create unique index if not exists fleet_id_key on public.fleet (id);

alter table public.assignments
  drop constraint if exists assignments_vehicle_fk;
alter table public.assignments
  add constraint assignments_vehicle_fk
  foreign key (vehicle_id) references public.fleet (id) on delete set null;
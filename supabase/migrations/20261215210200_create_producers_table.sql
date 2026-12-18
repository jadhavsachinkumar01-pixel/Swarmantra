begin;

create table if not exists public.producers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references auth.users(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  label_id uuid,
  name text not null,
  email text,
  notes text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists producers_owner_idx on public.producers(owner_id);
create index if not exists producers_label_idx on public.producers(label_id);

alter table public.producers enable row level security;

revoke all on table public.producers from anon, authenticated;
grant select, insert, update, delete on table public.producers to authenticated;

drop policy if exists producers_owner_select on public.producers;
create policy producers_owner_select
  on public.producers
  for select
  to authenticated
  using (
    owner_id = (select auth.uid())
    or profile_id = (select auth.uid())
    or (select public.is_admin())
  );

drop policy if exists producers_owner_insert on public.producers;
create policy producers_owner_insert
  on public.producers
  for insert
  to authenticated
  with check (
    owner_id = (select auth.uid())
    or profile_id = (select auth.uid())
    or (select public.is_admin())
  );

drop policy if exists producers_owner_update on public.producers;
create policy producers_owner_update
  on public.producers
  for update
  to authenticated
  using (
    owner_id = (select auth.uid())
    or profile_id = (select auth.uid())
    or (select public.is_admin())
  )
  with check (
    owner_id = (select auth.uid())
    or profile_id = (select auth.uid())
    or (select public.is_admin())
  );

drop policy if exists producers_owner_delete on public.producers;
create policy producers_owner_delete
  on public.producers
  for delete
  to authenticated
  using (
    owner_id = (select auth.uid())
    or profile_id = (select auth.uid())
    or (select public.is_admin())
  );

commit;

begin;

create table if not exists public.labels (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references auth.users(id) on delete cascade,
  owner_id uuid references auth.users(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists labels_owner_idx on public.labels(owner_id);
create index if not exists labels_profile_idx on public.labels(profile_id);

alter table public.labels enable row level security;

revoke all on table public.labels from anon, authenticated;
grant select, insert, update, delete on table public.labels to authenticated;

drop policy if exists labels_owner_select on public.labels;
create policy labels_owner_select
  on public.labels
  for select
  to authenticated
  using (
    owner_id = (select auth.uid())
    or profile_id = (select auth.uid())
    or (select public.is_admin())
  );

drop policy if exists labels_owner_insert on public.labels;
create policy labels_owner_insert
  on public.labels
  for insert
  to authenticated
  with check (
    owner_id = (select auth.uid())
    or profile_id = (select auth.uid())
    or (select public.is_admin())
  );

drop policy if exists labels_owner_update on public.labels;
create policy labels_owner_update
  on public.labels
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

drop policy if exists labels_admin_delete on public.labels;
create policy labels_admin_delete
  on public.labels
  for delete
  to authenticated
  using ((select public.is_admin()));

commit;

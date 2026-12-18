begin;

create table if not exists public.releases (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  label_id uuid,
  producer_id uuid,
  title text not null,
  artist_name text,
  release_type text,
  language text,
  genre text,
  description text,
  release_date date,
  copyright_declared boolean not null default false,
  ownership_declared boolean not null default false,
  isrc text,
  upc text,
  status text not null default 'draft',
  rejection_reason text,
  correction_notes text,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  distributed boolean not null default false,
  distributed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists releases_owner_idx on public.releases(owner_id);
create index if not exists releases_status_idx on public.releases(status);

alter table public.releases enable row level security;

revoke all on table public.releases from anon, authenticated;
grant select, insert, update on table public.releases to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists releases_owner_select on public.releases;
create policy releases_owner_select
  on public.releases
  for select
  to authenticated
  using (owner_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists releases_owner_insert on public.releases;
create policy releases_owner_insert
  on public.releases
  for insert
  to authenticated
  with check (owner_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists releases_owner_update on public.releases;
create policy releases_owner_update
  on public.releases
  for update
  to authenticated
  using (
    owner_id = (select auth.uid())
    and status in ('draft', 'corrections_required')
  )
  with check (
    owner_id = (select auth.uid())
    and status in ('draft', 'submitted', 'corrections_required')
  );

drop policy if exists releases_admin_update on public.releases;
create policy releases_admin_update
  on public.releases
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

commit;

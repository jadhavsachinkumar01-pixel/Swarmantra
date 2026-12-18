begin;

do $$
begin
  if to_regclass('public.labels') is not null
     and to_regclass('public.artists') is null then
    alter table public.labels rename to artists;
  elsif to_regclass('public.labels') is not null
        and to_regclass('public.artists') is not null then
    raise exception 'Both public.labels and public.artists exist; merge the data before renaming.';
  end if;

  if to_regclass('public.releases') is not null then
    if exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'releases' and column_name = 'label_id'
    ) and not exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'releases' and column_name = 'artist_id'
    ) then
      alter table public.releases rename column label_id to artist_id;
    elsif exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'releases' and column_name = 'label_id'
    ) and exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'releases' and column_name = 'artist_id'
    ) then
      raise exception 'Both releases.label_id and releases.artist_id exist; resolve the duplicate columns before migrating.';
    end if;
  end if;

  if to_regclass('public.producers') is not null then
    if exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'producers' and column_name = 'label_id'
    ) and not exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'producers' and column_name = 'artist_id'
    ) then
      alter table public.producers rename column label_id to artist_id;
    elsif exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'producers' and column_name = 'label_id'
    ) and exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'producers' and column_name = 'artist_id'
    ) then
      raise exception 'Both producers.label_id and producers.artist_id exist; resolve the duplicate columns before migrating.';
    end if;
  end if;
end;
$$;

do $$
begin
  if to_regclass('public.artists') is not null then
    if to_regclass('public.labels_owner_idx') is not null
       and to_regclass('public.artists_owner_idx') is null then
      alter index public.labels_owner_idx rename to artists_owner_idx;
    end if;
    if to_regclass('public.labels_profile_idx') is not null
       and to_regclass('public.artists_profile_idx') is null then
      alter index public.labels_profile_idx rename to artists_profile_idx;
    end if;

  end if;

  if to_regclass('public.producers') is not null
     and to_regclass('public.producers_label_idx') is not null
     and to_regclass('public.producers_artist_idx') is null then
    alter index public.producers_label_idx rename to producers_artist_idx;
  end if;
end;
$$;

create table if not exists public.artists (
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

create index if not exists artists_owner_idx on public.artists(owner_id);
create index if not exists artists_profile_idx on public.artists(profile_id);

alter table public.artists enable row level security;
revoke all on table public.artists from anon, authenticated;
grant select, insert, update, delete on table public.artists to authenticated;

drop policy if exists labels_owner_select on public.artists;
drop policy if exists labels_owner_insert on public.artists;
drop policy if exists labels_owner_update on public.artists;
drop policy if exists labels_admin_delete on public.artists;
drop policy if exists artists_owner_select on public.artists;
drop policy if exists artists_owner_insert on public.artists;
drop policy if exists artists_owner_update on public.artists;
drop policy if exists artists_admin_delete on public.artists;

create policy artists_owner_select
  on public.artists
  for select
  to authenticated
  using (
    owner_id = (select auth.uid())
    or profile_id = (select auth.uid())
    or (select public.is_admin())
  );

create policy artists_owner_insert
  on public.artists
  for insert
  to authenticated
  with check (
    owner_id = (select auth.uid())
    or profile_id = (select auth.uid())
    or (select public.is_admin())
  );

create policy artists_owner_update
  on public.artists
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

create policy artists_admin_delete
  on public.artists
  for delete
  to authenticated
  using ((select public.is_admin()));

alter table public.profiles drop constraint if exists profiles_role_check;
update public.profiles set role = 'artist' where role = 'label';
alter table public.profiles
  add constraint profiles_role_check check (role in ('admin', 'artist', 'producer'));

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  safe_role text;
begin
  safe_role := lower(coalesce(new.raw_user_meta_data->>'role', ''));
  if safe_role not in ('artist', 'producer') then
    safe_role := 'producer';
  end if;

  insert into public.profiles (id, full_name, email, phone, role, account_status)
  values (
    new.id,
    coalesce(
      nullif(btrim(new.raw_user_meta_data->>'full_name'), ''),
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    safe_role,
    'pending'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

commit;

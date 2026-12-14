-- SwarMantra complete non-file database integration
-- Phase 2 migration proposal. This file has not been applied.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  role text,
  account_status text not null default 'pending',
  status_reason text,
  approved_by uuid,
  approved_at timestamptz,
  rejected_at timestamptz,
  suspended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table if exists public.profiles
  add column if not exists full_name text,
  add column if not exists email text,
  add column if not exists phone text,
  add column if not exists role text,
  add column if not exists account_status text not null default 'pending',
  add column if not exists status_reason text,
  add column if not exists approved_by uuid,
  add column if not exists approved_at timestamptz,
  add column if not exists rejected_at timestamptz,
  add column if not exists suspended_at timestamptz,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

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

alter table if exists public.labels
  add column if not exists profile_id uuid references auth.users(id) on delete cascade,
  add column if not exists owner_id uuid references auth.users(id) on delete cascade,
  add column if not exists name text,
  add column if not exists email text,
  add column if not exists phone text,
  add column if not exists status text not null default 'pending',
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.producers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references auth.users(id) on delete cascade,
  owner_id uuid references auth.users(id) on delete cascade,
  label_id uuid references public.labels(id) on delete set null,
  name text not null,
  email text,
  notes text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table if exists public.producers
  add column if not exists profile_id uuid references auth.users(id) on delete cascade,
  add column if not exists owner_id uuid references auth.users(id) on delete cascade,
  add column if not exists label_id uuid references public.labels(id) on delete set null,
  add column if not exists name text,
  add column if not exists email text,
  add column if not exists notes text,
  add column if not exists status text not null default 'pending',
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.releases (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  label_id uuid references public.labels(id) on delete set null,
  producer_id uuid references public.producers(id) on delete set null,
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
  reviewed_by uuid references auth.users(id),
  distributed boolean not null default false,
  distributed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table if exists public.releases
  add column if not exists owner_id uuid references auth.users(id) on delete cascade,
  add column if not exists label_id uuid references public.labels(id) on delete set null,
  add column if not exists producer_id uuid references public.producers(id) on delete set null,
  add column if not exists title text,
  add column if not exists artist_name text,
  add column if not exists release_type text,
  add column if not exists language text,
  add column if not exists genre text,
  add column if not exists description text,
  add column if not exists release_date date,
  add column if not exists copyright_declared boolean not null default false,
  add column if not exists ownership_declared boolean not null default false,
  add column if not exists isrc text,
  add column if not exists upc text,
  add column if not exists status text not null default 'draft',
  add column if not exists rejection_reason text,
  add column if not exists correction_notes text,
  add column if not exists submitted_at timestamptz,
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewed_by uuid references auth.users(id),
  add column if not exists distributed boolean not null default false,
  add column if not exists distributed_at timestamptz,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.approval_requests (
  id uuid primary key default gen_random_uuid(),
  request_type text not null,
  subject_id uuid not null,
  requested_by uuid references auth.users(id) on delete set null,
  status text not null default 'pending',
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.release_tracks (
  id uuid primary key default gen_random_uuid(),
  release_id uuid not null references public.releases(id) on delete cascade,
  track_number integer not null default 1,
  track_title text not null,
  track_duration text,
  lyrics text,
  credits jsonb not null default '{}'::jsonb,
  isrc text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.approval_history (
  id uuid primary key default gen_random_uuid(),
  request_type text not null,
  subject_id uuid not null,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  previous_status text,
  new_status text,
  reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  title text not null,
  message text not null,
  related_type text,
  related_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists labels_owner_idx on public.labels(owner_id);
create index if not exists producers_owner_idx on public.producers(owner_id);
create index if not exists producers_label_idx on public.producers(label_id);
create index if not exists releases_owner_idx on public.releases(owner_id);
create index if not exists releases_status_idx on public.releases(status);
create index if not exists approvals_status_idx on public.approval_requests(status);
create index if not exists notifications_recipient_idx on public.notifications(recipient_id, is_read, created_at desc);
create index if not exists activity_logs_created_idx on public.activity_logs(created_at desc);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create or replace function public.prevent_profile_privilege_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if not public.is_admin() then
      raise exception 'Only admins can change account roles';
    end if;
  end if;
  if new.account_status is distinct from old.account_status then
    if not public.is_admin() then
      raise exception 'Only admins can change account status';
    end if;
  end if;
  return new;
end;
$$;

-- owner_id is not a profiles column in the original prototype; guard is applied only if the column exists.
drop trigger if exists protect_profile_privileges on public.profiles;
create trigger protect_profile_privileges
before update on public.profiles
for each row execute function public.prevent_profile_privilege_changes();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text := lower(coalesce(new.raw_user_meta_data->>'role', 'producer'));
  safe_role text;
  safe_status text;
begin
  safe_role := case when requested_role in ('label', 'producer') then requested_role else 'producer' end;
  safe_status := 'pending';

  insert into public.profiles (id, full_name, email, phone, role, account_status, created_at, updated_at)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email, ''), '@', 1)),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    safe_role,
    safe_status,
    now(),
    now()
  )
  on conflict (id) do update
  set email = excluded.email,
      phone = excluded.phone,
      full_name = excluded.full_name,
      updated_at = now();

  insert into public.approval_requests (
    request_type, subject_id, requested_by, status, submitted_at
  ) values (
    'account_' || safe_role, new.id, new.id, 'pending', now()
  );

  insert into public.activity_logs (actor_id, action, entity_type, entity_id, metadata)
  values (
    new.id,
    'registered',
    'account',
    new.id,
    jsonb_build_object('role', safe_role, 'status', safe_status)
  );

  return new;
end;
$$;

revoke execute on function public.handle_new_auth_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

insert into public.profiles (id, full_name, email, phone, role, account_status, created_at, updated_at)
select
  u.id,
  coalesce(u.raw_user_meta_data->>'full_name', split_part(coalesce(u.email, ''), '@', 1)),
  coalesce(u.email, ''),
  coalesce(u.raw_user_meta_data->>'phone', ''),
  case
    when lower(coalesce(u.raw_user_meta_data->>'role', '')) in ('label', 'producer')
      then lower(u.raw_user_meta_data->>'role')
    else 'producer'
  end,
  'pending',
  coalesce(u.created_at, now()),
  now()
from auth.users u
where not exists (
  select 1 from public.profiles p where p.id = u.id
);

update public.profiles
set account_status = case
      when role = 'admin' then 'approved'
      when role in ('label', 'producer') then 'pending'
      else 'pending'
    end,
    updated_at = now()
where account_status is null;

insert into public.approval_requests (
  request_type, subject_id, requested_by, status, submitted_at
)
select
  'account_' || p.role,
  p.id,
  p.id,
  'pending',
  p.created_at
from public.profiles p
where p.role in ('label', 'producer')
  and p.account_status = 'pending'
  and not exists (
    select 1
    from public.approval_requests ar
    where ar.request_type = 'account_' || p.role
      and ar.subject_id = p.id
  );

alter table public.profiles enable row level security;
alter table public.labels enable row level security;
alter table public.producers enable row level security;
alter table public.releases enable row level security;
alter table public.approval_requests enable row level security;
alter table public.approval_history enable row level security;
alter table public.notifications enable row level security;
alter table public.activity_logs enable row level security;

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
for select to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_admin on public.profiles;
create policy profiles_update_admin on public.profiles
for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists profiles_insert_self on public.profiles;
create policy profiles_insert_self on public.profiles
for insert to authenticated
with check (
  id = auth.uid()
  and role in ('label', 'producer')
  and account_status = 'pending'
);

drop policy if exists labels_owner_select on public.labels;
create policy labels_owner_select on public.labels
for select to authenticated
using (owner_id = auth.uid() or profile_id = auth.uid() or public.is_admin());

drop policy if exists labels_owner_insert on public.labels;
create policy labels_owner_insert on public.labels
for insert to authenticated
with check (owner_id = auth.uid() or profile_id = auth.uid() or public.is_admin());

drop policy if exists labels_owner_update on public.labels;
create policy labels_owner_update on public.labels
for update to authenticated
using (owner_id = auth.uid() or profile_id = auth.uid() or public.is_admin())
with check (owner_id = auth.uid() or profile_id = auth.uid() or public.is_admin());

drop policy if exists labels_admin_delete on public.labels;
create policy labels_admin_delete on public.labels
for delete to authenticated
using (public.is_admin());

drop policy if exists producers_owner_select on public.producers;
create policy producers_owner_select on public.producers
for select to authenticated
using (owner_id = auth.uid() or profile_id = auth.uid() or public.is_admin());

drop policy if exists producers_owner_insert on public.producers;
create policy producers_owner_insert on public.producers
for insert to authenticated
with check (owner_id = auth.uid() or profile_id = auth.uid() or public.is_admin());

drop policy if exists producers_owner_update on public.producers;
create policy producers_owner_update on public.producers
for update to authenticated
using (owner_id = auth.uid() or profile_id = auth.uid() or public.is_admin())
with check (owner_id = auth.uid() or profile_id = auth.uid() or public.is_admin());

drop policy if exists producers_owner_delete on public.producers;
create policy producers_owner_delete on public.producers
for delete to authenticated
using (owner_id = auth.uid() or profile_id = auth.uid() or public.is_admin());

drop policy if exists releases_owner_select on public.releases;
create policy releases_owner_select on public.releases
for select to authenticated
using (owner_id = auth.uid() or public.is_admin());

drop policy if exists releases_owner_insert on public.releases;
create policy releases_owner_insert on public.releases
for insert to authenticated
with check (
  owner_id = auth.uid()
  and exists (
    select 1 from public.profiles
    where id = auth.uid() and account_status = 'approved'
  )
);

drop policy if exists releases_owner_update on public.releases;
create policy releases_owner_update on public.releases
for update to authenticated
using (owner_id = auth.uid() and status in ('draft', 'corrections_required'))
with check (
  owner_id = auth.uid()
  and status in ('draft', 'submitted', 'corrections_required')
);

drop policy if exists releases_admin_update on public.releases;
create policy releases_admin_update on public.releases
for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists approvals_admin_select on public.approval_requests;
create policy approvals_admin_select on public.approval_requests
for select to authenticated
using (requested_by = auth.uid() or public.is_admin());

drop policy if exists approvals_submit_self on public.approval_requests;
create policy approvals_submit_self on public.approval_requests
for insert to authenticated
with check (
  requested_by = auth.uid()
  and request_type = 'release'
);

drop policy if exists history_select on public.approval_history;
create policy history_select on public.approval_history
for select to authenticated
using (subject_id = auth.uid() or actor_id = auth.uid() or public.is_admin());

drop policy if exists notifications_owner on public.notifications;
create policy notifications_owner on public.notifications
for select to authenticated
using (recipient_id = auth.uid() or public.is_admin());

drop policy if exists notifications_owner_update on public.notifications;
create policy notifications_owner_update on public.notifications
for update to authenticated
using (recipient_id = auth.uid())
with check (recipient_id = auth.uid());

drop policy if exists activity_admin_select on public.activity_logs;
create policy activity_admin_select on public.activity_logs
for select to authenticated
using (public.is_admin());

alter table public.release_tracks enable row level security;

drop policy if exists release_tracks_owner_select on public.release_tracks;
create policy release_tracks_owner_select on public.release_tracks
for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.releases r
    where r.id = release_tracks.release_id
      and r.owner_id = auth.uid()
  )
);

drop policy if exists release_tracks_owner_insert on public.release_tracks;
create policy release_tracks_owner_insert on public.release_tracks
for insert to authenticated
with check (
  exists (
    select 1 from public.releases r
    where r.id = release_tracks.release_id
      and r.owner_id = auth.uid()
      and r.status in ('draft', 'corrections_required')
  )
);

drop policy if exists release_tracks_owner_update on public.release_tracks;
create policy release_tracks_owner_update on public.release_tracks
for update to authenticated
using (
  exists (
    select 1 from public.releases r
    where r.id = release_tracks.release_id
      and r.owner_id = auth.uid()
      and r.status in ('draft', 'corrections_required')
  )
)
with check (
  exists (
    select 1 from public.releases r
    where r.id = release_tracks.release_id
      and r.owner_id = auth.uid()
      and r.status in ('draft', 'corrections_required')
  )
);

revoke all on public.profiles, public.labels, public.producers, public.releases,
  public.release_tracks, public.approval_requests, public.approval_history, public.notifications,
  public.activity_logs
from anon;

grant select on public.profiles to authenticated;
grant select, insert, update on public.labels to authenticated;
grant select, insert, update, delete on public.producers to authenticated;
grant select, insert, update on public.releases to authenticated;
grant select, insert, update on public.release_tracks to authenticated;
grant select on public.approval_requests, public.approval_history,
  public.notifications, public.activity_logs to authenticated;
grant update (is_read) on public.notifications to authenticated;

create or replace function public.admin_set_account_status(
  p_user_id uuid,
  p_status text,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  previous_status text;
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  if p_status not in ('approved', 'rejected', 'suspended', 'pending') then
    raise exception 'Invalid account status';
  end if;

  select account_status into previous_status
  from public.profiles
  where id = p_user_id
  for update;

  if previous_status is null then
    raise exception 'Profile not found';
  end if;

  update public.profiles
  set account_status = p_status,
      status_reason = nullif(trim(coalesce(p_reason, '')), ''),
      approved_by = case when p_status = 'approved' then auth.uid() else approved_by end,
      approved_at = case when p_status = 'approved' then now() else approved_at end,
      rejected_at = case when p_status = 'rejected' then now() else rejected_at end,
      suspended_at = case when p_status = 'suspended' then now() else suspended_at end,
      updated_at = now()
  where id = p_user_id;

  update public.approval_requests
  set status = p_status,
      reviewed_at = now(),
      reviewed_by = auth.uid(),
      updated_at = now()
  where request_type in ('account_label', 'account_producer')
    and subject_id = p_user_id;

  insert into public.approval_history (
    request_type, subject_id, actor_id, action,
    previous_status, new_status, reason
  ) values (
    'account',
    p_user_id,
    auth.uid(),
    p_status,
    previous_status,
    p_status,
    nullif(trim(coalesce(p_reason, '')), '')
  );

  insert into public.notifications (
    recipient_id, type, title, message, related_type, related_id
  ) values (
    p_user_id,
    'account_' || p_status,
    'Account ' || p_status,
    case p_status
      when 'approved' then 'Your account has been approved.'
      when 'rejected' then 'Your account request was rejected.'
      when 'suspended' then 'Your account has been suspended.'
      else 'Your account status is pending review.'
    end,
    'account',
    p_user_id
  );
end;
$$;

revoke execute on function public.admin_set_account_status(uuid, text, text) from public, anon;
grant execute on function public.admin_set_account_status(uuid, text, text) to authenticated;

create or replace function public.admin_review_release(
  p_release_id uuid,
  p_status text,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  previous_status text;
  release_owner uuid;
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  if p_status not in ('approved', 'rejected', 'corrections_required') then
    raise exception 'Invalid release review status';
  end if;

  select status, owner_id into previous_status, release_owner
  from public.releases
  where id = p_release_id
  for update;

  if previous_status is null then
    raise exception 'Release not found';
  end if;

  update public.releases
  set status = p_status,
      rejection_reason = case when p_status = 'rejected' then nullif(trim(coalesce(p_reason, '')), '') else rejection_reason end,
      correction_notes = case when p_status = 'corrections_required' then nullif(trim(coalesce(p_reason, '')), '') else correction_notes end,
      reviewed_at = now(),
      reviewed_by = auth.uid(),
      updated_at = now()
  where id = p_release_id;

  insert into public.approval_requests (
    request_type, subject_id, requested_by, status, submitted_at, reviewed_at, reviewed_by
  ) values (
    'release', p_release_id, release_owner, p_status, now(), now(), auth.uid()
  );

  insert into public.approval_history (
    request_type, subject_id, actor_id, action,
    previous_status, new_status, reason
  ) values (
    'release',
    p_release_id,
    auth.uid(),
    p_status,
    previous_status,
    p_status,
    nullif(trim(coalesce(p_reason, '')), '')
  );

  insert into public.notifications (
    recipient_id, type, title, message, related_type, related_id
  ) values (
    release_owner,
    'release_' || p_status,
    'Release ' || p_status,
    case p_status
      when 'approved' then 'Your release has been approved.'
      when 'rejected' then 'Your release was rejected.'
      else 'Corrections were requested for your release.'
    end,
    'release',
    p_release_id
  );
end;
$$;

revoke execute on function public.admin_review_release(uuid, text, text) from public, anon;
grant execute on function public.admin_review_release(uuid, text, text) to authenticated;

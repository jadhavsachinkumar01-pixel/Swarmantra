begin;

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

create index if not exists release_tracks_release_idx
  on public.release_tracks(release_id, track_number);

alter table public.release_tracks enable row level security;

revoke all on table public.release_tracks from anon, authenticated;
grant select, insert, update on table public.release_tracks to authenticated;

drop policy if exists release_tracks_owner_select on public.release_tracks;
create policy release_tracks_owner_select
  on public.release_tracks
  for select
  to authenticated
  using (
    (select public.is_admin())
    or exists (
      select 1
      from public.releases r
      where r.id = release_tracks.release_id
        and r.owner_id = (select auth.uid())
    )
  );

drop policy if exists release_tracks_owner_insert on public.release_tracks;
create policy release_tracks_owner_insert
  on public.release_tracks
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.releases r
      where r.id = release_tracks.release_id
        and r.owner_id = (select auth.uid())
        and r.status in ('draft', 'corrections_required')
    )
  );

drop policy if exists release_tracks_owner_update on public.release_tracks;
create policy release_tracks_owner_update
  on public.release_tracks
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.releases r
      where r.id = release_tracks.release_id
        and r.owner_id = (select auth.uid())
        and r.status in ('draft', 'corrections_required')
    )
  )
  with check (
    exists (
      select 1
      from public.releases r
      where r.id = release_tracks.release_id
        and r.owner_id = (select auth.uid())
        and r.status in ('draft', 'corrections_required')
    )
  );

commit;

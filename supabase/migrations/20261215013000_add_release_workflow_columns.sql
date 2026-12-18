begin;

alter table public.releases
  add column if not exists submitted_at timestamptz,
  add column if not exists reviewed_at timestamptz,
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists copyright_declared boolean not null default false,
  add column if not exists ownership_declared boolean not null default false;

commit;

begin;

create table if not exists public.approval_requests (
  id uuid primary key default gen_random_uuid(),
  request_type text not null,
  subject_id uuid not null,
  requested_by uuid references auth.users(id) on delete set null,
  status text not null default 'pending',
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists approval_requests_status_idx
  on public.approval_requests(status);
create index if not exists approval_requests_subject_idx
  on public.approval_requests(request_type, subject_id);

alter table public.approval_requests enable row level security;

revoke all on table public.approval_requests from anon, authenticated;
grant select, insert on table public.approval_requests to authenticated;

drop policy if exists approvals_admin_select on public.approval_requests;
create policy approvals_admin_select
  on public.approval_requests
  for select
  to authenticated
  using (
    requested_by = (select auth.uid())
    or (select public.is_admin())
  );

drop policy if exists approvals_submit_self on public.approval_requests;
create policy approvals_submit_self
  on public.approval_requests
  for insert
  to authenticated
  with check (
    requested_by = (select auth.uid())
    and request_type = 'release'
    and status = 'pending'
    and exists (
      select 1
      from public.releases
      where id = subject_id
        and owner_id = (select auth.uid())
        and status = 'submitted'
    )
  );

commit;

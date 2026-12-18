begin;

drop policy if exists profiles_admin_select on public.profiles;
create policy profiles_admin_select
  on public.profiles
  for select
  to authenticated
  using ((select public.is_admin()));

create or replace function public.admin_review_release(
  p_release_id uuid,
  p_status text,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  previous_status text;
  release_owner uuid;
  updated_requests integer;
  review_reason text := nullif(btrim(coalesce(p_reason, '')), '');
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  if p_status is null or p_status not in ('approved', 'rejected', 'corrections_required') then
    raise exception 'Invalid release review status';
  end if;

  select r.status, r.owner_id
    into previous_status, release_owner
  from public.releases r
  where r.id = p_release_id
  for update;

  if not found then
    raise exception 'Release not found';
  end if;

  if previous_status <> 'submitted' then
    raise exception 'Only submitted releases can be reviewed';
  end if;

  update public.releases
  set status = p_status,
      rejection_reason = case when p_status = 'rejected' then review_reason else null end,
      correction_notes = case when p_status = 'corrections_required' then review_reason else null end,
      reviewed_at = now(),
      reviewed_by = auth.uid(),
      updated_at = now()
  where id = p_release_id;

  update public.approval_requests
  set status = p_status,
      reviewed_at = now(),
      reviewed_by = auth.uid(),
      updated_at = now()
  where request_type = 'release'
    and subject_id = p_release_id
    and status = 'pending';

  get diagnostics updated_requests = row_count;
  if updated_requests = 0 then
    insert into public.approval_requests (
      request_type, subject_id, requested_by, status, submitted_at, reviewed_at, reviewed_by
    ) values (
      'release', p_release_id, release_owner, p_status, now(), now(), auth.uid()
    );
  end if;

  insert into public.notifications (
    recipient_id, type, title, message, related_type, related_id
  ) values (
    release_owner,
    'release_' || p_status,
    'Release ' || replace(p_status, '_', ' '),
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

commit;

begin;

revoke update on table public.profiles from public, anon, authenticated;
grant update (full_name, phone, updated_at) on table public.profiles to authenticated;

drop policy if exists profiles_update_own_contact on public.profiles;
create policy profiles_update_own_contact
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

commit;

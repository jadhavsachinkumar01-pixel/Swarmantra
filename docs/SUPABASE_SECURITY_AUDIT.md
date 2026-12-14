# SwarMantra - Supabase Security Verification Report

## 1. Audit scope aur status

यह report एक **read-only security verification** है। कोई database change, SQL execution, migration application, RLS policy change, grant change, Storage bucket change, user/role change या production setting change नहीं किया गया।

### Audit का प्रकार

- Frontend और configuration source का static inspection।
- Project में मौजूद SQL/migrations का repository inspection।
- Supabase CLI/configuration availability की जांच।
- Supabase publishable key से read-only REST probe की कोशिश।
- File/code search करके privileged credential या Storage usage की जांच।

## 2. Verification availability

### Verified local facts

निम्न facts repository से directly verified हैं:

- Supabase CLI executable command उपलब्ध नहीं मिली।
- Project root में `.env` या `.env.local` नहीं मिला।
- `supabase/` directory नहीं मिली।
- `supabase.toml` नहीं मिली।
- Repository में कोई `.sql` migration नहीं मिली।
- Remote database से linked project configuration नहीं मिली।

### Remote verification result

Supabase REST schema endpoint को configured publishable key के साथ read-only request से query करने की कोशिश की गई। Response **401 Unauthorized** मिला।

इससे केवल यह verified है कि इस session में remote schema metadata accessible नहीं रहा। यह prove नहीं करता कि remote database RLS बंद है, या tables insecure हैं।

**क्योंकि remote database credentials और service-level read access उपलब्ध नहीं हैं, निम्न items live evidence से verify नहीं किए जा सके:**

- Actual schema
- RLS policies
- Table grants
- Column privileges
- Storage bucket list
- Storage object policies
- Live role privileges
- Remote migrations की accuracy

## 3. Verified frontend/database integration facts

### Supabase configuration

`supabase-config.js` में:

- Supabase project URL है।
- एक publishable key है।
- `createClient()` के माध्यम से browser client बनाया गया है।

Publishable key को secret credential नहीं माना जाना चाहिए। यह frontend में उपलब्ध होना सामान्य है।

### Authentication

Source में verified authentication calls हैं:

- `signUp`
- `signInWithPassword`
- `signOut`
- `getSession`
- `onAuthStateChange`

Login के बाद application `profiles` table से:

- `id`
- `full_name`
- `role`

query करता है। Dashboard role और route guard इस fetched `profiles.role` को उपयोग करते हैं।

### Suspected database objects

Repository में explicit schema evidence के आधार पर केवल schema assumptions मिले:

#### `profiles`

Code assume करता है कि निम्न columns हैं:

- `id`
- `full_name`
- `role`

#### `labels`

Legacy `app.js` implementation assume करता है कि निम्न columns हैं:

- `id`
- `name`
- `email`
- `phone`
- `status`
- `owner_id`
- `created_at`

#### `producers`

Repository में `producers` table का direct database query नहीं मिला। Modular pages producer records को browser-memory preview में रखते हैं।

#### `releases`

Repository में `releases` table का direct database query नहीं मिला। Releases केवल browser-memory preview में रखे जाते हैं।

**इन assumptions को actual Supabase schema नहीं माना जाना चाहिए।**

## 4. Actual schema

### Verified findings

- Source file में केवल table/column assumptions मिले।
- Remote/live schema response available नहीं रहा।
- Migration files नहीं मिले।

### Unverified findings

निम्न items live verification की जरूरत रखते हैं:

- `profiles` की actual columns, types, constraints और foreign keys।
- `labels` की actual columns और owner relationship।
- `producers` table exist करती है या नहीं।
- `releases` table exist करती है या नहीं।
- Related tables, indexes, constraints और triggers।
- `auth.users` से profile sync mechanism।

**Actual schema status: Unverified**

## 5. RLS policies

### Verified findings

- RLS policy definitions repository में नहीं मिलीं।
- कोई SQL migration या Supabase migration folder नहीं मिला।
- Frontend में RLS policy equivalent दिखने वाली कोई service/API source नहीं मिली।

### Unverified findings

निम्न policies की existence और correctness unknown हैं:

- `profiles` select policy।
- `profiles` insert policy।
- `profiles` update policy।
- `profiles.role` update restriction।
- `labels` owner isolation।
- `labels` admin management policy।
- `producers` owner isolation।
- `releases` creator isolation।
- `releases` admin review policy।
- Public/anon access policies।

**RLS status: Not verifiable; Critical risk**

## 6. Table-level and column-level privileges

### Verified findings

- Frontend द्वारा privileged credential exposure नहीं मिला।
- `service_role` या service secret browser source में नहीं मिला।
- Legacy और modular code में database privilege configuration नहीं मिला।

### Unverified findings

Remote metadata से यह verify करना आवश्यक है:

- `anon` की `SELECT`, `INSERT`, `UPDATE`, `DELETE` permissions।
- `authenticated` की table grants।
- Admin role/jwt privilege model।
- `profiles.role` column update grant।
- `labels.owner_id` column update grant।
- `releases.owner_id` या equivalent ownership column privileges।
- Sensitive column-level restrictions।

**Table/column privilege status: Unverified**

## 7. `profiles.role` modification risk

### Verified code behavior

- Signup selected role को user metadata में भेजता है।
- Dashboard role authoritative रूप से `profiles.role` से fetch होता है।
- Frontend का selected role login के बाद disabled/hide हो जाता है।
- कोई frontend direct `profiles.role` update query नहीं मिली।

### Security conclusion

Frontend role selector से role edit not implemented है।

लेकिन यह alone secure नहीं है। Remote database के माध्यम से यह user evidence आवश्यक है:

- क्या authenticated user अपनी `profiles.role` column update कर सकता है।
- क्या RLS `role` field को block करता है।
- क्या client-side update grant column/row policy से restricted है।
- क्या कोई trigger role परिवर्तन को रोकता है।

**Status: Unverified. यदि authenticated user अपनी `role` update कर सकता है तो Critical privilege-escalation risk है।**

## 8. `owner_id` modification risk

### Verified code behavior

Legacy `app.js` में:

- Label insert में `owner_id` को selected profile ID के रूप में set किया जाता है।
- Selected customer को frontend में `role === 'label'` से validate किया जाता है।
- Label update और delete queries exist हैं।
- Modular dashboard में label/producers/releases browser preview हैं।

### Security conclusion

Frontend check ownership field बदलने से रोकने के लिए पर्याप्त नहीं है।

Remote verification चाहिए कि:

- क्या authenticated user अपना या arbitrary `owner_id` set कर सकता है।
- क्या update policy only old owner को permit करती है।
- क्या insert policy owner को `auth.uid()` तक सीमित करती है।
- क्या admin के पास controlled assignment function/procedure है।

**Status: Unverified. Arbitrary `owner_id` change possible होने पर High/Critical data-access risk हो सकता है।**

## 9. Label and Producer isolation

### Verified findings

**Label**

- Legacy code में label records `owner_id` से associate किए जाते हैं।
- Modular label preview filtering कुछ UI contexts में `ownerId === account.userId` जैसी condition उपयोग करती है।

**Producer**

- Producer preview में `ownerId === account.userId` से client-side filtering की जाती है।
- Label या producer के लिए live Supabase table query नहीं मिली।
- Producer ownership का actual database schema verify नहीं हुआ।

### Security conclusion

Current live isolation status unknown है।

Backend में RLS requirements:

- Label user केवल अपनी label records देखे।
- Label user केवल assigned producers देखे।
- Producer केवल अपने records देखे।
- Admin केवल authorized admin policy के अनुसार records देखे।
- RLS direct REST queries को भी cover करे।

**Status: Unverified**

## 10. Admin permissions

### Verified findings

- Frontend admin actions account.role `admin` से conditionally enabled हैं।
- Dashboard route guard admin routes को profile-derived admin role तक सीमित करता है।
- कोई database-level admin permission definition repository में नहीं मिली।

### Security conclusion

Frontend checks remote API authorization substitute नहीं हैं।

Admin permissions के लिए verify करना आवश्यक है:

- Admin role क्या database में authoritative है।
- कौन सी helper function `admin` role check करती है।
- क्या RLS admin policies JWT metadata या `profiles.role` पर depend करती हैं।
- क्या direct Supabase API request admin actions को रोकती है।
- क्या role update स्वयं admin-only या non-user-writable है।

**Status: Unverified; admin privilege model secure होना Critical है।**

## 11. Storage buckets and file access

### Verified findings

- Frontend file inputs audio और artwork चुनती हैं।
- Selected files tab memory में रहते हैं।
- कोई Storage `upload()`, signed URL, public URL या bucket call नहीं मिली।
- कोई Storage migration/policy नहीं मिली।
- Audio/artwork remote server पर upload नहीं होते।

### Unverified findings

Remote bucket existence unknown है:

- release audio bucket
- artwork bucket
- public/private classification
- MIME restrictions
- file-size limits
- owner folder structure
- signed URL policy
- public URL exposure
- malware/metadata validation

**Storage status: No frontend upload integration; live Storage policies unverified**

## 12. Privileged credentials in frontend

### Verified findings

Frontend में दिखने वाली values:

- Supabase project URL
- Supabase publishable key

निम्न privileged credentials नहीं मिले:

- Supabase `service_role` key
- Supabase database password
- Supabase secret key
- JWT signing secret
- Storage service credential
- payment or DSP secret

**Conclusion: Repository source में कोई service-level credential exposure नहीं मिला. Publishable URL/key publicly available configuration हैं, not proof of privileged access.**

## 13. Migration vs remote database

### Verified findings

- Repository में कोई migration नहीं मिली।
- Remote database schema/live migrations inspect करने के लिए CLI या database connection नहीं मिला।
- इसलिए migration drift का कोई evidence नहीं है।

### Conclusion

Migration accuracy **not verifiable** है। यह claim नहीं किया जा सकता कि remote schema migrations से match करता है।

## 14. Critical security risks

### 1. Critical: RLS policies unknown

Remote tables के लिए RLS state, policies और grants verify नहीं हुए। Direct browser access से unauthorized read/write possible है या नहीं, इस security check में prove नहीं हुआ।

### 2. Critical: Role escalation unknown

यदि authenticated user अपनी `profiles.role` update कर सकता है, तो वह admin route/actions तक खुद को elevate कर सकता है।

### 3. Critical: Profile bootstrap unknown

Signup के लिए `profiles` row creation mechanism repository में नहीं मिला। Database trigger या function remote पर exists नहीं या absent हो सकता है।

### 4. High: Ownership isolation unknown

`owner_id` या equivalent ownership controls की live RLS verify नहीं हुई। Label/producer cross-account access possible हो सकता है।

### 5. High: Admin permissions unknown

Admin actions केवल frontend guards पर depend करते दिखते हैं। Live database admin checks absent या weak हो सकते हैं।

### 6. High: Releases and Storage not production connected

Releases browser memory में हैं और files upload नहीं होतीं। Production version में secure Storage और real release tables आवश्यक हैं।

### 7. Medium: Legacy database code

`app.js` में label insert/update/delete queries हैं। यदि stale entry future में active हो, database behavior और authorization expectations बदल सकते हैं।

## 15. Recommended fixes

### Priority 1

1. Supabase CLI को project से link करें।
2. Read-only database dump/export करें।
3. `profiles`, `labels`, `producers`, `releases` और related tables enumerate करें।
4. `pg_policies`, table grants और column privileges inspect करें।
5. Migrations को repository में version करें।

### Priority 2

1. `profiles.role` को users से non-updateable बनाएं।
2. Admin role provisioning को controlled function या secure admin workflow तक सीमित करें।
3. Ownership insert/update को `auth.uid()` या server-side helper से enforce करें।
4. Label/producer/release RLS policies isolate करें।
5. Admin-only operations को RLS/helper functions से enforce करें।

### Priority 3

1. Private release Storage buckets बनाएं।
2. Owner-scoped signed upload/download policies जोड़ें।
3. MIME, extension और size server/edge validation जोड़ें।
4. Release submission को approved database workflow से जोड़ें।
5. Frontend profile update और role-sensitive fields को split/restrict करें।

## 16. Exact SQL migration proposals

नीचे दिए SQL **proposal हैं**। इन्हें execute नहीं किया गया है। Actual live column names और existing schema के बाद only approved migration के रूप में इन्हें adjust करना होगा।

### Proposed migration 1: profile role protection

```sql
create or replace function public.prevent_profile_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if not public.is_admin() then
      raise exception 'Only admins can change profile roles';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists prevent_profile_role_change on public.profiles;

create trigger prevent_profile_role_change
before update of role on public.profiles
for each row
execute function public.prevent_profile_role_change();
```

### Proposed migration 2: admin helper

```sql
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke execute on function public.is_admin() from anon;
grant execute on function public.is_admin() to authenticated;
```

### Proposed migration 3: profiles RLS

```sql
alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles
for select
to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own_safe_fields" on public.profiles;
create policy "profiles_update_own_safe_fields"
on public.profiles
for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());
```

**Note:** PostgreSQL column-level privilege and trigger needed to prevent `role` update. Policy alone does not fully protect a freely writable role column.

### Proposed migration 4: labels ownership

```sql
alter table public.labels enable row level security;

drop policy if exists "labels_select_owner_or_admin" on public.labels;
create policy "labels_select_owner_or_admin"
on public.labels
for select
to authenticated
using (owner_id = auth.uid() or public.is_admin());

drop policy if exists "labels_insert_owner_or_admin" on public.labels;
create policy "labels_insert_owner_or_admin"
on public.labels
for insert
to authenticated
with check (owner_id = auth.uid() or public.is_admin());

drop policy if exists "labels_update_owner_or_admin" on public.labels;
create policy "labels_update_owner_or_admin"
on public.labels
for update
to authenticated
using (owner_id = auth.uid() or public.is_admin())
with check (owner_id = auth.uid() or public.is_admin());

drop policy if exists "labels_delete_admin" on public.labels;
create policy "labels_delete_admin"
on public.labels
for delete
to authenticated
using (public.is_admin());

revoke all on table public.labels from anon;
grant select, insert, update on table public.labels to authenticated;
```

### Proposed migration 5: producers ownership

```sql
alter table public.producers enable row level security;

drop policy if exists "producers_select_owner_or_admin" on public.producers;
create policy "producers_select_owner_or_admin"
on public.producers
for select
to authenticated
using (owner_id = auth.uid() or public.is_admin());

drop policy if exists "producers_insert_owner_or_admin" on public.producers;
create policy "producers_insert_owner_or_admin"
on public.producers
for insert
to authenticated
with check (owner_id = auth.uid() or public.is_admin());

drop policy if exists "producers_update_owner_or_admin" on public.producers;
create policy "producers_update_owner_or_admin"
on public.producers
for update
to authenticated
using (owner_id = auth.uid() or public.is_admin())
with check (owner_id = auth.uid() or public.is_admin());

drop policy if exists "producers_delete_owner_or_admin" on public.producers;
create policy "producers_delete_owner_or_admin"
on public.producers
for delete
to authenticated
using (owner_id = auth.uid() or public.is_admin());

revoke all on table public.producers from anon;
grant select, insert, update, delete on table public.producers to authenticated;
```

### Proposed migration 6: releases ownership and review

```sql
alter table public.releases enable row level security;

drop policy if exists "releases_select_owner_or_admin" on public.releases;
create policy "releases_select_owner_or_admin"
on public.releases
for select
to authenticated
using (owner_id = auth.uid() or public.is_admin());

drop policy if exists "releases_insert_owner" on public.releases;
create policy "releases_insert_owner"
on public.releases
for insert
to authenticated
with check (owner_id = auth.uid());

drop policy if exists "releases_update_owner_draft" on public.releases;
create policy "releases_update_owner_draft"
on public.releases
for update
to authenticated
using (
  owner_id = auth.uid()
  and status in ('draft', 'submitted')
)
with check (owner_id = auth.uid());

drop policy if exists "releases_admin_review" on public.releases;
create policy "releases_admin_review"
on public.releases
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

revoke all on table public.releases from anon;
grant select, insert, update on table public.releases to authenticated;
```

### Proposed migration 7: profile auto-provisioning trigger

```sql
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    case
      when coalesce(new.raw_user_meta_data->>'role', '') in ('label', 'producer')
        then new.raw_user_meta_data->>'role'
      else 'producer'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();
```

**Role selection policy must be reviewed before using this trigger.**

### Proposed migration 8: private Storage policies

```sql
insert into storage.buckets (id, name, public)
values
  ('release-audio', 'release-audio', false),
  ('release-artwork', 'release-artwork', false)
on conflict (id) do update set public = false;

create policy "release_audio_owner_upload"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'release-audio'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "release_audio_owner_read"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'release-audio'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()
  )
);

create policy "release_artwork_owner_upload"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'release-artwork'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "release_artwork_owner_read"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'release-artwork'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()
  )
);
```

## 17. Read-only inspection queries

जब Supabase CLI/database access उपलब्ध हो, तो निम्न queries read-only evidence के लिए उपयोग किए जा सकते हैं:

```sql
select table_schema, table_name
from information_schema.tables
where table_schema = 'public'
order by table_name;
```

```sql
select table_name, column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name in ('profiles', 'labels', 'producers', 'releases')
order by table_name, ordinal_position;
```

```sql
select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('profiles', 'labels', 'producers', 'releases')
order by tablename, policyname;
```

```sql
select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('profiles', 'labels', 'producers', 'releases')
order by table_name, grantee, privilege_type;
```

```sql
select grantee, table_name, column_name, privilege_type
from information_schema.column_privileges
where table_schema = 'public'
  and table_name in ('profiles', 'labels', 'producers', 'releases')
order by table_name, column_name, grantee;
```

```sql
select id, name, public
from storage.buckets
order by name;
```

```sql
select schemaname, tablename, policyname, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'storage'
  and tablename = 'objects'
order by policyname;
```

```sql
select app, text
from supabase_migrations.schema_migrations
order by version;
```

यदि `supabase_migrations.schema_migrations` live project में accessible न हो, तो Supabase CLI के माध्यम से linked project migration status inspect करना होगा।

## 18. Missing access checklist

इस audit को complete करने के लिए निम्न में से एक access आवश्यक है:

- Supabase CLI login और project link।
- Database connection URL for read-only role।
- Admin dashboard से schema/policy export।
- Read-only SQL role या transaction.
- Remote migration folder link.
- Storage bucket/policy read access.

## 19. Final conclusion

Current repository में privileged frontend credential या direct secret exposure नहीं मिला। Publishable key expected frontend configuration की तरह present है।

हालांकि live database schema, RLS, privileges, role modification controls, owner isolation और Storage policies verify नहीं हो सके।

इसलिए:

- **Security passed claim: नहीं।**
- **Security failed claim: केवल evidence के बिना नहीं।**
- **Status: Security verification incomplete, remote evidence required.**
- **Highest immediate risk: RLS/role/owner policy state unknown.**

यह Phase केवल report और proposal stage है। Database या migration execution नहीं हुआ।

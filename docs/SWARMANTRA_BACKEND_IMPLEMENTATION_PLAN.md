# SwarMantra - Backend Implementation Plan

## 1. Phase 1 scope aur निष्कर्ष

यह **Phase 1 – inspection and implementation plan** है। इस document में existing project की architecture, likely database usage, missing backend components और safe implementation sequence दर्ज हैं।

### जान-बूझकर नहीं किए गए काम

- Production database में कोई SQL execute नहीं किया गया।
- कोई migration apply नहीं की गई।
- कोई table, RLS policy, grant या trigger नहीं बदला गया।
- कोई Storage bucket या policy नहीं बनाई गई।
- कोई user, role या auth setting नहीं बदली गई।
- Existing files या demo data delete नहीं किए गए।
- No production settings changed.

## 2. Executive summary

SwarMantra अभी भी frontend-first dashboard prototype है जिसमें Supabase Authentication partial रूप से connected है। User login और profile role lookup मौजूद है, लेकिन registration approval, releases, Storage, notifications और audit history अभी real database-backed नहीं हैं।

### Current readiness

| Area | Status | Production readiness |
|---|---|---|
| Vite/JavaScript modular architecture | Present | Medium |
| Supabase Authentication | Partial | Medium |
| Profile role lookup | Present | High risk without RLS verification |
| Registration approval | Missing | Not ready |
| Labels/producers persistence | Preview/legacy split | Not ready |
| Release persistence | Preview-only | Not ready |
| Storage uploads | Missing | Not ready |
| Release approval | Preview-only | Not ready |
| Notifications/activity | Preview-only | Not ready |
| RLS policies | Unverified | Critical |
| Remote migrations | Unavailable | Critical |

**Overall: Authentication shell present, production backend not implemented.**

## 3. Existing project architecture

### Entry points

- `index.html`: shared app layout और auth script entry।
- `auth.js`: compatibility loader जो `src/auth/auth.js` import करता है।
- `src/auth/auth.js`: login/signup/session/profile logic।
- `src/app.js`: modular dashboard, router, preview actions और release-builder submission flow।
- `src/shared/router/router.js`: frontend route authorization।
- `src/shared/navigation/menus.js`: role-wise menu और route configuration।
- `supabase-config.js`: browser Supabase client configuration।

### Legacy and compatibility code

- `app.js`: legacy label/database code।
- `dashboard.js`: older preview/legacy dashboard logic।
- `appbackup.js`: backup/old prototype script।
- README में भी old files और modular files का separation documented है।

Implementation में backward compatibility के लिए legacy files रखे जा सकते हैं, लेकिन active backend flow को एक authoritative module path पर consolidate करना चाहिए।

## 4. Existing authentication workflow

### Verified source behavior

1. `src/auth/auth.js` email/password से login करता है।
2. `signUp` से Auth account बनाया जाता है।
3. Signup metadata में full name, phone और selected label/producer role भेजा जाता है।
4. Admin signup frontend पर blocked है।
5. Login के बाद `profiles` table से `id`, `full_name`, `role` fetched होती है।
6. Role केवल `admin`, `label`, `producer` हो तो dashboard initialize होता है।
7. Missing/invalid profile पर session sign-out होता है।
8. Page load पर `getSession()` से session restore होती है।

### Verified frontend guard

- `src/shared/router/router.js` admin, label और producer routes अलग रखता है।
- Release-builder creator routes label और producer users तक सीमित हैं।
- Unauthorized route पर role-specific home page खोलने की कोशिश होती है।

### Authentication gaps

- Profile create/sync mechanism repository में absent है।
- Pending account status pending होने पर login restriction नहीं दिखाई जाती।
- Admin signup intentionally blocked है, लेकिन secure admin provisioning mechanism नहीं मिला।
- Signup metadata role browser-controlled है; profile role को database-side authoritative बनाना जरूरी है।
- Role/status update policy live Supabase पर verify नहीं हुई।
- Registration history और approval request table नहीं मिलीं।

## 5. Existing frontend modules

### Admin modules

`src/admin/` में dashboard, users, labels, producers, releases, approvals, pending/approved/rejected releases, distribution, royalties, payments, support, activity, profile और settings के page modules हैं।

### Label modules

`src/label/` में dashboard, profile, producers, releases, draft/submitted/approved/rejected releases, release details, royalty/earnings/payment, team, support और settings हैं।

### Producer modules

`src/producer/` में dashboard, profile, music, release types, draft/submitted/approved/rejected releases, metadata, analytics, royalty/earnings/payment, support और settings हैं।

### Release builder modules

`src/release-builder/` में 15 steps हैं:

1. release type
2. basic information
3. artist information
4. music direction
5. song credits
6. lyrics
7. track list
8. track title
9. track details
10. audio upload
11. artwork upload
12. ISRC/UPC
13. store selection
14. copyright declaration
15. final review

### Shared architecture

- Dynamic `import.meta.glob` page loading।
- Shared route and menu registry।
- Shared sidebar/header/toast/components।
- Shared preview data service।
- Tab-memory release draft and file state।
- Escape-HTML utility।

## 6. Existing database assumptions

Repository में कोई migration/schema SQL नहीं मिला। इसलिए कोई actual remote table treated as verified नहीं है।

### `profiles`

Code assumptions:

- `id`
- `full_name`
- `role`

Required future fields:

- `email`
- `phone`
- `account_status`
- `status_reason`
- `approved_by`
- `approved_at`
- `rejection_reason`
- `suspended_at`
- `created_at`
- `updated_at`

### `labels`

Legacy `app.js` assumptions:

- `id`
- `name`
- `email`
- `phone`
- `status`
- `owner_id`
- `created_at`

Actual remote schema इस evidence से confirm नहीं है।

### `producers`

- Repository में direct Supabase query नहीं मिली।
- Frontend preview data में name, email, notes और owner ID store होते हैं।
- Actual table/columns live database में unverified हैं।

### `releases`

- Direct Supabase release table query नहीं मिली।
- Modular frontend release preview in-memory है।
- Existing release metadata fields frontend draft में बनते हैं।
- Actual remote table unverified है।

## 7. Existing RLS policies

### Verified

- Repository में कोई RLS migration/policy नहीं मिली।
- Supabase project linked locally नहीं है।
- Live policy metadata inspect नहीं किया जा सका।

### Unverified

- `profiles` policies।
- `labels` policies।
- `producers` policies।
- `releases` policies।
- Additional approval tables।
- Storage policies।
- Function/security definer policies।

**RLS का सुरक्षित होना claim नहीं किया गया।**

## 8. Existing Storage buckets and policies

### Verified

- Audio और artwork file inputs exist करते हैं।
- Files tab memory में रहते हैं।
- Frontend file-size/type checks exist करते हैं।
- Supabase Storage API calls नहीं मिले।
- Storage bucket migrations/policies नहीं मिले।

### Unverified

- Storage bucket existence।
- Public/private status।
- Existing file naming rules।
- Object owner folders।
- Read/upload/delete policies।
- Existing orphan objects।

## 9. Existing authentication and credential posture

### Verified

- Supabase project URL frontend में hard-coded है।
- Publishable key frontend में है।
- `service_role` key repository में नहीं मिली।
- Database password repository में नहीं मिला।
- Secret/DSP/payment credentials repository में नहीं मिले।

Publishable key को secret मानना गलत है, लेकिन उसे बिना RLS और server authorization के data exposure के रूप में नहीं माना जाना चाहिए।

### Missing configuration

- `.env` or `.env.local`
- `supabase.toml`
- `supabase/` folder
- Migration folder
- Supabase CLI executable
- Linked project ref
- Read-only database credentials

## 10. Missing backend functionality

### Registration

- Permanent profile creation
- Registration approval request
- Pending/approved/rejected/suspended account status
- Registration history
- Admin approval/rejection/suspension
- Pending login restriction

### Domain entities

- Labels
- Producers
- Label-to-producer assignments
- Release metadata
- Release tracks
- Release files
- Approval requests/history
- Notifications
- Activity logs

### Workflows

- Secure song and artwork upload
- Release submit/resubmit
- Admin review
- Admin approve/reject/corrections
- Rejection reason visibility
- Distribution status separate from approval

### Dashboards

- Real counts and lists
- Admin pending request counts
- User account status
- Notification unread counts
- Realtime or polling refresh

## 11. Proposed database design

Migrations को existing tables के actual remote schema के बाद लिखना चाहिए। Existing tables अगर compatible हों तो extend किए जाएंगे; duplicate tables नहीं बनाए जाएंगे।

### Recommended core additions

#### `profiles`

Existing profile record को identity/role/status के लिए extend करें:

- `id uuid primary key references auth.users(id)`
- `full_name text not null`
- `email text`
- `phone text`
- `role text`
- `account_status text`
- `status_reason text`
- `approved_by uuid`
- `approved_at timestamptz`
- `rejected_at timestamptz`
- `suspended_at timestamptz`
- `created_at timestamptz`
- `updated_at timestamptz`

### `labels`

- `id uuid`
- `profile_id uuid`
- `label_name text`
- `status`
- `created_at`
- `updated_at`

Existing legacy `owner_id` design अगर मौजूद है तो उसे preserve करते हुए migration में compatibility बनाए रखें।

### `producers`

- `id uuid`
- `profile_id uuid`
- `label_id uuid nullable`
- `producer_name text`
- `email text`
- `status`
- `created_at`
- `updated_at`

### `releases`

- `id uuid`
- `owner_id uuid`
- `label_id uuid`
- `producer_id uuid`
- `title`
- `artist_name`
- `release_type`
- `language`
- `genre`
- `description`
- `release_date`
- `copyright_declared`
- `ownership_declared`
- `isrc`
- `upc`
- `status`
- `rejection_reason`
- `correction_notes`
- `submitted_at`
- `reviewed_at`
- `distributed_at nullable`
- `created_at`
- `updated_at`

### `release_tracks`

- `id`
- `release_id`
- `track_number`
- `track_title`
- `track_duration`
- `lyrics`
- `credits`
- `isrc`
- `created_at`
- `updated_at`

### `release_files`

- `id`
- `release_id`
- `owner_id`
- `file_kind` audio/artwork
- `storage_bucket`
- `storage_path`
- `file_name`
- `file_type`
- `file_size`
- `uploaded_at`

### `approval_requests`

- `id`
- `request_type` account/release
- `subject_id`
- `requested_by`
- `status`
- `submitted_at`
- `reviewed_at`
- `reviewed_by`

### `approval_history`

- `id`
- `request_type`
- `subject_id`
- `actor_id`
- `action`
- `previous_status`
- `new_status`
- `reason`
- `created_at`

### `notifications`

- `id`
- `recipient_id`
- `type`
- `title`
- `message`
- `related_type`
- `related_id`
- `is_read`
- `created_at`

### `activity_logs`

- `id`
- `actor_id`
- `action`
- `entity_type`
- `entity_id`
- `metadata jsonb`
- `created_at`

## 12. Proposed migrations

नीचे migration list हैं। SQL execution अभी नहीं हुआ।

### Migration 001 – profile and auth bootstrap

- Add profile fields.
- Add account status constraints.
- Add auth user trigger.
- Prevent admin role self-assignment.
- Add role/status update restrictions.
- Create registration approval request for pending label/producer users.

### Migration 002 – label/producer ownership

- Extend/create labels/producers tables.
- Add profile foreign keys.
- Add label-producer assignments if not already present.
- Add ownership indexes.
- Enable RLS.
- Prevent normal users from changing owner IDs.

### Migration 003 – release domain

- Create or extend releases.
- Create release_tracks.
- Create release_files.
- Add foreign keys and constraints.
- Add status workflow constraints.
- Add indexes for owner/status/release date.
- Keep distributed status separately from approval status.

### Migration 004 – approval workflow

- Create approval_requests.
- Create approval_history.
- Add account/release review actions.
- Add admin-only RPC functions for approval/rejection/suspension.
- Prevent direct status/role modifications through grants.

### Migration 005 – notifications and activity

- Create notifications.
- Create activity_logs.
- Add triggers or transaction functions for registration, submission and review events.
- Add unread-count indexes.

### Migration 006 – Storage

- Create private `release-audio` bucket.
- Create private `release-artwork` bucket.
- Add owner/admin storage policies.
- Add file metadata table policies.
- Validate size/type through frontend and edge/function/server checks.

### Migration 007 – dashboard views/functions

- Create safe dashboard summary function/views.
- Add pagination support.
- Add pending and recent activity queries.
- Avoid exposing cross-user rows.

## 13. Proposed SQL migration structure

Actual migration execution Phase 2 में approval के बाद होगा।

Suggested repository files:

```text
supabase/
  migrations/
    202612140001_profile_auth_bootstrap.sql
    202612140002_label_producer_model.sql
    202612140003_release_schema.sql
    202612140004_approval_workflow.sql
    202612140005_notifications_activity.sql
    202612140006_private_storage.sql
    202612140007_dashboard_queries.sql
```

SQL migration principles:

- Existing tables first inspect and extend.
- No destructive `drop table`.
- No data deletion.
- Add constraints after backfill.
- Use transactions.
- Avoid `security definer` where ordinary RLS is sufficient.
- If `security definer` use is necessary, lock `search_path` and revoke public execute.
- No direct browser privilege to role/status/owner fields.

## 14. Security requirements for implementation

### Account security

- Normal signup cannot create admin.
- Profile/role provisioning by trusted trigger/function.
- Pending users cannot open protected business routes.
- Pending users cannot upload or submit releases.
- Admin approval RPC must verify caller role server-side/database-side.

### RLS

- RLS enabled on every business table.
- User policy by `auth.uid()`.
- Label isolation by label ownership.
- Producer isolation by profile/assignment.
- Release isolation by owner/label/producer.
- Admin policies explicit and tested.
- Anon role no access except public auth endpoints.

### Storage

- Private buckets.
- Ownership in folder path or metadata.
- Signed URLs with short expiry.
- No public bucket links for master audio or cover artwork.
- File size/type validation.
- Audio and artwork delete only with database transaction/authorized function.

### Privileged operations

- Approval actions via database RPC or Edge Function.
- Browser-only button hiding insufficient.
- `service_role` stays server-only.
- Audit history written for every status change.

## 15. Implementation phases

### Phase 1 – completed

- Project inspection.
- Backend audit.
- Security audit.
- Implementation plan.
- No database or code changes.

### Phase 2 – database migrations

- Inspect live schema through read-only access.
- Create migration files.
- Review SQL and RLS.
- Ask approval before applying.
- Apply migrations in a staging/test project where possible.

### Phase 3 – registration and approvals

- Profile bootstrap.
- Account pending status.
- Approval requests.
- Admin approval/rejection/suspend/reactivate.
- Approval history and notifications.
- Pending login restriction.

### Phase 4 – Storage and release data

- Private buckets.
- Audio/artwork signed uploads.
- release_files metadata.
- release_tracks metadata.
- Secure file access.
- Update existing release-builder to persist data.

### Phase 5 – release workflow

- Submit/re-submit.
- Admin review.
- Corrections.
- Approval/rejection history.
- Rejection reason.
- Distribution status kept separate.

### Phase 6 – dashboards and notifications

- Replace preview lists with Supabase queries.
- Real counts.
- Pending requests.
- Recent activity.
- Notification list and unread count.
- Realtime only for needed notification stream.

### Phase 7 – testing

- Registration and pending restriction tests.
- Admin account approval/rejection/suspend tests.
- Cross-user access tests.
- Role modification denial.
- Owner ID modification denial.
- Upload type/size tests.
- Release submission/approval/rejection tests.
- Audio/artwork access tests.
- Build and UI regression tests.

## 16. Required manual Supabase Dashboard steps

### Immediate setup needed

1. Sign in to Supabase Dashboard.
2. Open the existing SwarMantra project.
3. Export actual `public` schema and migration history.
4. Verify existing `profiles`, `labels`, `producers`, `releases` tables.
5. Capture RLS and policy list.
6. Capture table and column grants.
7. Capture all Storage buckets and object policies.
8. Verify auth providers and email confirmation settings.
9. Verify existing admin account/profile.
10. Confirm production backup or snapshot exists before migrations.

### Optional CLI setup

1. Install Supabase CLI.
2. Login.
3. Create project link.
4. Pull schema/migrations in a read-only review step.
5. Initialize `supabase/migrations`.

No production migration should be run until manual review and explicit approval.

## 17. Security risks

### Critical

- Live RLS state unknown.
- Live role modification policy unknown.
- Live owner_id modification policy unknown.
- Live migration history unavailable.
- Remote schema not inspected.

### High

- Legacy label database code can coexist with modular preview code.
- Profile provisioning trigger may be absent.
- Pending account status may not block uploads.
- Release table and approval history absent.
- Storage private access not implemented.
- Direct frontend-only authorization is insufficient.

### Medium

- Supabase URL/key hard-coded.
- No environment abstraction.
- No automated tests.
- No `.gitignore` found.
- Generated dist and node_modules could be accidentally tracked.

## 18. Frontend implementation strategy

Frontend reuse strategy:

- Keep current role-specific page folders.
- Replace preview service calls with a centralized Supabase service module.
- Keep shared router and menus.
- Add account-status gate in auth initialization.
- Add pending/rejected/suspended status UI.
- Add real admin pending/approval pages.
- Replace in-memory release preview submission with Storage upload plus database insert.
- Add upload progress and resumable upload handling only if needed.
- Keep release-builder steps; replace draft persistence with database draft API only after schema approval.
- Add paginated Supabase queries for lists.
- Use Realtime only for notification counts/streams.

## 19. Testing matrix

| Test | Expected result |
|---|---|
| Label signup | Auth user, profile, pending approval request created |
| Producer signup | Auth user, profile, pending approval request created |
| Pending login | Dashboard protected actions denied |
| Admin approval | Profile status approved, history and notification created |
| Admin rejection | Profile status rejected, reason visible |
| Suspend/reactivate | Status and history updated |
| Song upload | Private audio/artwork files plus file metadata |
| Release submit | Submitted status and approval request created |
| Admin approval | Review action stored; distributed remains false |
| Admin reject | Rejection reason visible to owner |
| Correction resubmit | Previous history retained; submitted status restored |
| Cross-user access | No rows/files outside authorization |
| Role update | Normal user denied |
| owner_id update | Normal user denied |

## 20. Database access needed for Phase 2

To safely complete live database implementation, one of these is required:

- Supabase CLI authenticated and project linked.
- Read-only PostgreSQL connection.
- Supabase Dashboard SQL export.
- Migration/schema export from project owner.
- Existing migration files for merge.

The implementation should proceed only after read-only live schema and RLS evidence is available.

## 21. Final Phase 1 recommendation

**Recommended next action:** Wait for the user to choose and provide read-only Supabase access, or export the live schema/policies/migrations.

Then Phase 2 should:

1. Inspect live schema.
2. Identify reusable tables.
3. Produce exact reviewed migration files.
4. Create RLS and Storage policies.
5. Run migration only in staging or after explicit production approval.

No implementation has started beyond this read-only plan.

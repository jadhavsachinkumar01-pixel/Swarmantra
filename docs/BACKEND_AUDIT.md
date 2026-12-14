# SwarMantra - Backend Audit Report

## 1. Audit scope aur status

यह **Phase 1 backend audit** है। इस audit में केवल project का source code और configuration inspect किए गए हैं।

### जान-बूझकर नहीं किए गए काम

- Database में कोई SQL नहीं चलाया गया।
- कोई migration नहीं बनाई या लागू की गई।
- कोई table, RLS policy, trigger, Storage bucket या grant नहीं बदला गया।
- कोई production setting नहीं बदला गया।
- कोई existing file delete नहीं की गई।
- Application का व्यवहार या UI modify नहीं किया गया।

Database तक live administrative/API access उपलब्ध नहीं होने के कारण RLS policies, actual schema और grants का प्रत्यक्ष verification इस report में नहीं किया जा सकता।

## 2. Executive summary

SwarMantra अभी एक **frontend-led modular dashboard prototype** है जिसमें Supabase Authentication का partial integration मौजूद है। `profiles` table से role लेकर dashboard route guards और UI role setup चलता है, लेकिन अधिकांश business features database से जुड़े नहीं हैं।

### मुख्य निष्कर्ष

| क्षेत्र | स्थिति | Risk स्तर |
|---|---|---|
| Supabase Auth | Implemented | Medium |
| Profile-based role | Implemented partially | High |
| Database data operations | Minimal / mostly legacy | High |
| RLS और grants | Unverified / no migration evidence | Critical |
| Releases, royalties, payments | Preview-only | High for production |
| File upload | Local selection only | High for production |
| Modular frontend architecture | Present | Medium |
| Backend API / server module | Not present | High |
| Environment configuration | Hard-coded public config | Medium |

**कुल प्रोडक्शन readiness: Low**

## 3. Project structure

Project एक no-build-entry-style, Vite-based HTML/JavaScript application है।

- `index.html`: main shared layout और auth module entry।
- `auth.js`: modular auth के लिए compatibility loader।
- `src/auth/auth.js`: login, signup, session restore और profile role resolution।
- `supabase-config.js`: Supabase URL और publishable key।
- `src/app.js`: authenticated modular dashboard, router और preview actions।
- `src/shared/navigation/menus.js`: role-wise menu और routes।
- `src/shared/router/router.js`: role-aware route guard।
- `src/shared/services/preview-data.js`: browser-memory preview collections।
- `src/shared/state/release-draft.js`: tab-memory release draft और local file objects।
- `src/admin/`: 22 admin page modules।
- `src/label/`: 31 label page modules।
- `src/producer/`: 31 producer page modules।
- `src/release-builder/`: 15 release-builder steps।
- `app.js`, `dashboard.js`, `appbackup.js`: older or compatibility implementations retained as legacy files।

No SQL migration folder, Supabase function folder या backend server directory source में मौजूद नहीं मिला।

## 4. Supabase integration

### Configuration

`supabase-config.js` में project URL और publishable key configured हैं।

Publishable key को secret मानने की जरूरत नहीं है; इसे frontend में होना सामान्य है। फिर भी key/client configuration के लिए hard-coded values और environment variables के बीच स्पष्ट separation नहीं है।

### Present Supabase features

- `supabase.auth.signUp`
- `supabase.auth.signInWithPassword`
- `supabase.auth.signOut`
- `supabase.auth.getSession`
- `supabase.auth.onAuthStateChange`
- `profiles` table से authenticated profile fetch
- Legacy `labels` table read/write operations `app.js` में मौजूद हैं

### Missing backend features

निम्न features source में वास्तविक integration के रूप में नहीं मिले:

- Releases database CRUD
- Label / producer ownership database APIs
- DSP distribution integration
- Audio/artwork Storage upload
- ISRC/UPC generation या verification service
- Royalty processing
- Payment processing
- Ticket persistence
- Announcement persistence
- Team invitation and email system
- Server-side business validation
- Edge Functions
- Database migrations या schema definitions

## 5. Authentication flow

### Login

1. User email और password भरता है।
2. `signInWithPassword` से Supabase session बनती है।
3. Session में मौजूद `user.id` का उपयोग करके `profiles` table से profile fetched होती है।
4. `profiles.id`, `profiles.full_name` और `profiles.role` read होते हैं।
5. Role केवल `admin`, `label` या `producer` हो तो dashboard initialize होता है।
6. Invalid या missing profile पर session logout हो जाती है।

### Signup

- `admin` signup intentionally disabled है।
- Label और producer signup allowed है।
- Signup के समय `full_name`, `phone` और selected role को Supabase user metadata में भेजा जाता है।
- Email confirmation के बाद session मिलने पर dashboard open होता है।
- Metadata में role होने के बावजूद code dashboard role को `profiles.role` से ही तय करता है।

### Session restore

Page refresh या पुनः load पर `getSession()` से existing session restore होती है। `SIGNED_OUT` event auth screen दिखाता है।

### Current auth risks

- **User metadata role trusted नहीं है**, जो इस implementation में अच्छा है, लेकिन profile creation और role synchronization का mechanism repository में absent है।
- अगर `profiles` row मौजूद नहीं है तो account login नहीं कर सकता।
- अगर profile table में role गलत या stale है, UI dashboard वही role दिखाएगा।
- `profiles.role` को user द्वारा update किया जा सकता है या नहीं, इसकी RLS पुष्टि नहीं हो पा रही।
- Admin account केवल signup से नहीं, database/profile provisioning से होना चाहिए।
- Session को केवल client-side route guard से enforce करना पर्याप्त नहीं है।

## 6. Roles and authorization

Supported roles:

- `admin`
- `label`
- `producer`

Role resolution authoritative source `profiles.role` है। Browser में दिखाई देने वाला account role selector legacy `index.html` shell में मौजूद है, लेकिन auth module login के बाद उसे hide और disable करता है। Modular dashboard भी profile-derived account object का उपयोग करता है।

### Frontend route guard

`src/shared/router/router.js` में:

- Admin routes केवल `admin` role को मिलते हैं।
- Label और producer routes respective role को मिलते हैं।
- Release-builder routes केवल `label` और `producer` को मिलते हैं।
- Unauthorized route पर role-specific home page खोल दी जाती है।

यह UI navigation guard है; यह database authorization substitute नहीं है। Supabase RLS और policy enforcement होना अनिवार्य है।

### Existing role security gaps

1. RLS policies का कोई source copy या migration नहीं मिला।
2. `profiles.role` के लिए कौन insert/update कर सकता है, यह unverified है।
3. Admin-only frontend actions को database/API में independently enforce करने का evidence नहीं मिला।
4. Label ownership और producer ownership के बीच server-side enforcement absent है।
5. Legacy `app.js` में label delete/update operations मौजूद हैं; ये modular dashboard के current entry में active नहीं दिखते, फिर भी repository में stale/executable code risk बना सकता है।

## 7. Database usage

Repository में explicit database schema files नहीं मिले। Source assumptions के अनुसार निम्न table/columns दिखाई देते हैं:

### `profiles`

- `id`
- `full_name`
- `role`

### `labels` - legacy implementation में

- `id`
- `name`
- `email`
- `phone`
- `status`
- `owner_id`
- `created_at`

### Additional business tables

किसी release, royalty, payment, support ticket या DSP table का वास्तविक schema source में नहीं मिला।

## 8. Frontend preview state

### Browser-memory preview

`preview-data.js` केवल current tab process memory में data रखता है। इसमें:

- labels
- producers
- releases
- tickets
- announcements
- invitations
- activity

कुछ actions को UI में approve/reject या delete की तरह दिखाया जाता है, लेकिन वे केवल browser session preview हैं।

### Release draft

`release-draft.js`:

- text fields और step values tab memory में रखता है।
- audio/artwork `File` objects को memory में रखता है।
- `localStorage` का उपयोग नहीं करता।
- database, Storage या DSP को file upload नहीं करता।

यह implementation privacy और persistence के लिए स्पष्ट separation रखता है, लेकिन production release submission के लिए insufficient है।

## 9. Security audit

### Critical risks

1. **RLS status unknown**
   - कोई RLS migration/policy repository में नहीं है।
   - Live Supabase के बिना यह verify नहीं किया जा सकता कि tables read/write सुरक्षित हैं।
   - Frontend-only checks से direct Supabase API misuse रोका नहीं जा सकता।

2. **Role assignment और profile bootstrap**
   - Profile row बनाने वाला database trigger या server function नहीं मिला।
   - Signup metadata role और authoritative profile role के बीच synchronization mechanism absent है।

### High risks

1. **Legacy database write code**
   - `app.js` में labels update/delete/insert operations हैं।
   - यदि कोई stale script future build या entry में active हो जाए, unauthorized operations या unexpected behavior हो सकता है।

2. **Business data is only preview**
   - Releases, approval, support, team, royalties और payments production data नहीं हैं।
   - UI में status दिखने का मतलब database approval या delivery नहीं है।

3. **File upload absent**
   - Audio/artwork केवल browser में locally selected हैं।
   - Storage bucket, signed upload, MIME validation और malware/metadata validation backend नहीं हैं।

4. **Client-side-only validation**
   - ISRC, UPC, duration और file-size checks frontend में हैं।
   - इन्हें duplicate server-side validation की जरूरत है।

### Medium risks

1. **Hard-coded frontend configuration**
   - Project URL और publishable key source में visible हैं।
   - Publishable key secret नहीं है, लेकिन environment separation और key rotation नहीं है।

2. **No `.gitignore`**
   - Audit में project root पर `.gitignore` नहीं मिला।
   - Future में `.env`, keys या generated output accidentally committed होने का risk रहता है।

3. **No backend server/API**
   - Privileged operations के लिए कोई isolated server boundary नहीं है।
   - Emails, payouts, admin operations और DSP calls सीधे browser environment पर rely नहीं करना चाहिए।

4. **Error handling**
   - Login/profile errors visible हैं।
   - Legacy label operations में browser alerts और direct error exposure हैं।

## 10. Architecture assessment

### Positive points

- Admin/label/producer के लिए modules अलग हैं।
- Shared router, navigation और page components मौजूद हैं।
- `profiles.role` को authoritative role source माना गया है।
- Email/password auth के लिए Supabase SDK उपयोग होता है।
- Release draft और preview data स्पष्ट रूप से memory-only हैं।
- HTML rendering में एक common `escapeHtml` utility मौजूद है।
- Production UI entry और legacy files अलग पहचान में रखे गए हैं।

### Gaps

- No backend service layer in source.
- No schema/migrations in repository.
- No Supabase Edge Functions.
- No Storage integration.
- No real CRUD repositories for domain entities.
- No audit log persistence.
- No server-side role enforcement evidence.
- No automated tests.
- No backend test or API contract.
- No environment abstraction for Supabase config.
- No clear generated `dist` and dependency ignore rules.

## 11. Production go-live gaps

Production launch से पहले कम से कम निम्न items आवश्यक हैं:

1. Live database schema और RLS policies की review.
2. Profile auto-create trigger या approved provisioning flow.
3. Role change restriction और admin-only privilege policy.
4. Label/producer ownership rules.
5. Releases, tracks, artwork, audio और submission tables.
6. Supabase Storage bucket और signed upload policies.
7. Server-side validation और Edge Functions/API.
8. Approval workflow with immutable audit trail.
9. DSP partner integration and delivery tracking.
10. Royalties, payments और payout reconciliation.
11. Support, notification और announcement persistence.
12. Team invitation and account lifecycle.
13. Automated auth/RLS/integration tests.
14. `.gitignore` और environment variable setup.

## 12. Recommended implementation order

Backend automation शुरू करने पर recommended sequence:

1. Supabase schema inventory और RLS documentation।
2. `profiles`, role and ownership model।
3. Auth-trigger/profile provisioning।
4. Label और producer entity APIs।
5. Release and track submission tables।
6. Storage upload and file policies।
7. Approval/rejection workflow।
8. Distribution and DSP integrations।
9. Royalties/payments.
10. Audit logs, notifications और support.

## 13. Final audit opinion

Current project का frontend modular और visually organized है, लेकिन वह **production backend-ready नहीं है**। Authentication सही दिशा में है क्योंकि role को `profiles.role` से लिया जाता है, लेकिन database schema, RLS, role provisioning और business entities verified नहीं हैं।

इस stage पर अगले safe step है **database schema/RLS inventory और profile provisioning design**। तब तक release submission, file upload, approvals और financial features को frontend preview मानना चाहिए।

## 14. Inspected key files

- `index.html`
- `auth.js`
- `supabase-config.js`
- `src/auth/auth.js`
- `src/app.js`
- `src/shared/router/router.js`
- `src/shared/navigation/menus.js`
- `src/shared/services/preview-data.js`
- `src/shared/state/release-draft.js`
- `src/shared/pages/management-pages.js`
- `src/shared/pages/release-list.js`
- `app.js`
- `dashboard.js`
- `README.md`
- `package.json`

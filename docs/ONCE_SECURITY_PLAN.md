# ONCE central-account security plan

**Audit date:** 2026-12-18  
**Status:** Read-only findings and proposed controls; no security settings or live database state were changed.

## Security invariants

1. The central ONCE PAT exists only in Supabase Edge Function Secrets.
2. The browser never receives the PAT, service-role key, webhook signing secret, or payment credentials.
3. Only an authenticated SwarMantra Admin can access central account/credit controls or trigger an ONCE submission.
4. Every release operation validates the caller, Admin role where required, internal release owner, internal approval state, and ONCE linkage server-side.
5. Labels/Producers can read only their own SwarMantra records and never central ONCE credentials or account-management controls.
6. Internal approval, ONCE processing, and per-store delivery are separate status dimensions.
7. Log safe codes and correlation identifiers, not authorization headers, secrets, full upload tokens, or unnecessarily complete personal/payment payloads.

## Confirmed current controls

- `supabase-config.js` creates a browser Supabase client using a publishable key. This is not a server secret; RLS is the security boundary.
- `src/auth/auth.js` signs up non-Admin accounts, fetches `profiles.role` after login, and does not accept a browser role switch as the authoritative role.
- The current source role values are `admin`, `artist`, and `producer`; the UI hides Admin signup. The latest migration clamps new profile roles to `artist` or `producer`.
- `public.is_admin()` checks the authenticated profile role in SQL.
- Migrations define RLS for profiles, artists, producers, releases, release tracks, approval requests, and notifications.
- `admin_review_release(...)` is a `SECURITY DEFINER` function that checks `public.is_admin()`, requires a submitted release, updates the internal decision, and creates a notification.
- Profile update grants are limited to contact columns in the visible migration.
- No ONCE PAT, service-role key, Storage upload code, Edge Function, or ONCE webhook receiver was found in the current source tree.

## Risks and gaps in the inspected worktree

### Authorization and account ownership

- The product requirements say Label/Producer, but current roles and UI say Artist/Producer. `labels` and `label_id` are renamed to `artists` and `artist_id`. The release rows have `owner_id`, `artist_id`, and `producer_id`, but no owner type or visible constraint proving that linked entities belong to the release owner.
- The frontend checks role and filters some rows, but those checks are not a substitute for RLS or Edge Function authorization.
- `src/auth/auth.js` validates the profile role but does not check `account_status`; profiles default to `pending` in migrations. If account approval should gate access, that gate is not present in the observed login flow.
- `admin_set_account_status(...)` is called by application code but is absent from the visible migration set. Do not assume this Admin action is functional or protected remotely without checking the deployed database.
- `admin_review_release(...)` is protected by SQL role/status checks. The RLS policies also allow owners to update a release from draft/corrections states into `submitted`; internal approval still requires the separate Admin RPC.
- No release-to-ONCE ownership verification exists because no ONCE server operation exists yet.

### RLS and live state

The repository migrations define policies, but the live Supabase database was not inspected. A migration in a local tree is not evidence that it is applied remotely. Verify deployed RLS, grants, functions, triggers, and migration history before relying on these controls.

`artists` and `producers` policies allow owner/profile/admin access. Their ownership relationships need a data-model review so one tenant cannot assign or mutate another tenant’s entity through a permissive relationship. `releases` owner policies scope by `owner_id`; the current model does not yet cover customer account ownership as specified in the master architecture.

The code queries `activity_logs`, but no such table is created in the visible migrations. Treat it as unverified, not as an established audit trail.

### Files and secrets

- Audio and cover files are only local `File` objects in the release-draft module. They are not uploaded or persisted.
- No private Storage bucket or `storage.objects` RLS policies exist in the repository migrations.
- There is no `.gitignore` in the current root; build output and Vite cache files appear in the worktree status. Add ignore rules in a later implementation phase, after reviewing tracked generated files.
- Never add `ONCE_ACCESS_TOKEN` to Vite/frontend environment variables. A `VITE_` variable is exposed to the browser.
- Do not let the Edge Function proxy arbitrary user-supplied URLs. If using ONCE `/files/from-url`, generate short-lived URLs only for verified files belonging to the authorized internal release.
- For large ONCE chunk uploads, the official docs return a scoped `upload_token` and upload endpoints. Treat that token as a secret and send chunks only to the returned official endpoint; do not confuse it with the PAT.

### External API, billing, and retry safety

- ONCE submissions debit the central account. Require Admin confirmation and a fresh official quote; use ONCE `balance.covered` rather than a client-side formula.
- A quote does not reserve balance. Internal per-customer allocations need separate concurrency-safe accounting and explicit policy.
- Build a database-backed idempotency/queue design. A timeout after an ONCE request may be ambiguous; reconcile before retrying. Do not blindly retry chargeable calls.
- Enforce upstream timeouts, validate response content types/shapes, respect `429` retry information, and return sanitized error envelopes to the UI.
- Keep internal review status, ONCE job state, aggregate delivery, and individual store status separate. Never show “Live” based on internal approval or optimistic UI.

### Webhooks

The official Status documentation specifies `x-once-event` and `x-once-signature`, with `sha256=<hex>` for HMAC-SHA256 over the **raw** request body using the endpoint signing secret. Verify before parsing/trusting the payload and compare safely. Keep the signing secret in Edge Function Secrets.

The documented sample does not expose a stable event ID. Do not invent one. Persist a local payload digest/idempotency key, deduplicate retries, and make processing transactional. Respond successfully only after durable receipt, then process idempotently. Monitor the documented retry/disable behavior and reconcile through the status endpoint.

## Required tests before production

- Non-Admin cannot call central account, checkout, auto-reload, quote, or submit operations.
- Admin role is read from the verified profile/database, not a JSON body or URL.
- User A cannot read, upload, quote, submit, or synchronize User B’s release or assets.
- Unapproved, rejected, or already-submitted releases cannot enter the ONCE submission path.
- Browser bundles, network payloads, errors, and logs never expose the PAT or service-role key.
- Storage upload/read policies enforce owner and release path; no public asset leakage.
- Duplicate/concurrent submission and unknown-outcome retry cases do not create unintended charges.
- Webhook invalid signatures fail; exact retries are idempotent; partial delivery remains per-store.
- Ledger tests cover atomic updates, races, rollback, duplicate keys, and reconciliation.
- Build and browser console checks run after implementation.

## Audit limitations

This plan is based on source/migrations and official public ONCE documentation. No live Supabase policy test, production secret inspection, signed upload, authenticated ONCE call, webhook registration, release submission, or credit purchase was performed.

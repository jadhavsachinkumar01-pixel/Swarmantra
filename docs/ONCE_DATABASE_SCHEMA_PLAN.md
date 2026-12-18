# ONCE integration database schema plan

**Audit date:** 2026-12-18  
**Status:** Proposed only. No SQL was executed and no migration was created or applied.

## Existing repository-defined objects

The visible migration history defines or alters these objects:

| Object | Current purpose/evidence | ONCE integration implication |
|---|---|---|
| `profiles` | Auth-linked user profile, role, account status, contacts | Current role set ends at `admin`, `artist`, `producer`; this does not express Label vs Producer account ownership |
| `artists` | Created by renaming the earlier `labels` table; profile/owner references and contact/status fields | Current name may be an artist entity rather than the Label account required by the business design |
| `producers` | Producer/profile/owner fields and optional `artist_id` after rename | Existing relationship is not an explicit multi-tenant billing owner model |
| `releases` | Internal release metadata, `owner_id`, `artist_id`, `producer_id`, internal review/status fields, `distributed` flags | Reuse as the internal release record; it has no ONCE ID, ONCE status, owner type, quote, actual ONCE charge, or synchronization timestamp |
| `release_tracks` | Release ID, number, title, duration, lyrics, JSONB credits, ISRC | Reuse for tracks; it has no audio Storage path, ONCE track identifier, per-track explicit/type/AI state, or normalized writer rows |
| `approval_requests` | Internal release approval request/status | Retain as internal review; do not reuse it as ONCE submission state |
| `notifications` | Recipient notifications and read state | Existing notifications do not provide ONCE job/webhook processing |

`public.is_admin()`, `public.handle_new_auth_user()`, and `public.admin_review_release(...)` are defined in migrations. Application code also calls `admin_set_account_status(...)`, but that function was not found in the visible migrations. `activity_logs` is queried by application code but is not created by the visible migrations. These may exist remotely or in omitted history; live state is unverified.

The latest role/table rename migration is present in the worktree and uncommitted. It migrates `label` profiles to `artist`, renames label references to artist references, and sets the role check to `admin|artist|producer`. Do not assume the deployed database has this migration applied.

## Ownership model decision required before schema design

The master business requirement names Labels and Producers, while the inspected current application uses an `artist` role and `artists` table. Before adding columns or policies, decide whether:

1. `artist` is the Label account under a new display name;
2. an Artist is a catalog entity owned by a separate Label account; or
3. a distinct Label profile/entity/role must be restored/introduced.

The release migration has `owner_id`, `artist_id`, and `producer_id`, but no `owner_type`, and the visible schema does not enforce that these catalog IDs belong to the authenticated owner. Do not implement ambiguous `owner_type` semantics or create a duplicate `labels` table until this mapping is approved.

## Proposed evolution, reusing current tables

### Internal release and track records

Extend `releases` only after deciding ownership:

- Preserve the internal release UUID and owner relationship.
- Add ONCE release identifier (unique when present), submission state, aggregate delivery state, last job/status sync timestamps, and a minimal sanitized last-error code.
- Store the actual quote snapshot/quote time and actual charged credits separately; do not treat a quote as a reservation or as a charge.
- Keep internal review status separate from ONCE submission/delivery status.
- Keep `release_tracks` and its `credits` JSONB; define and validate the shape before depending on it. Add only fields required by the approved storage/ONCE metadata model.
- Record per-track asset references in private Storage, not in browser memory or public permanent URLs.

Do not store the PAT, service-role key, webhook signing secret, upload token, payment details, or unnecessary complete API responses in release rows.

### Submission queue and idempotency

Propose a database-backed submission job/outbox keyed to an internal release, with:

- a unique submission/idempotency key;
- explicit lifecycle (`queued`, `running`, `succeeded`, `failed`, `needs_reconciliation`);
- attempt count, safe error code, timestamps, and worker/lease data;
- foreign keys to the release and an internal owner;
- a unique constraint preventing simultaneous active ONCE submissions for the same release.

The enqueue operation should be atomic with the internal approved-state check. Use a short database transaction/row lock to claim work, then release the transaction before network calls. Do not hold database transactions open during ONCE HTTP requests.

ONCE documents duplicate-submission behavior for matching submissions, but that is not a substitute for local idempotency. If an ONCE request times out after the remote side may have accepted it, mark it for reconciliation before retrying.

### Internal customer credit ledger

No ledger exists in the visible migrations. If SwarMantra allocates customer credits/costs, propose append-only ledger entries linked to an owner and release, with:

- a stable idempotency key;
- distinct entries for customer payment, internal credit grant/debit, ONCE cost allocation, refund/reversal, and service fee/revenue;
- exact currency/credit units and a documented rate policy;
- actor and timestamp;
- database transaction/row-lock logic to prevent concurrent overspend.

Do not mix ONCE account transactions with SwarMantra customer payments or internal allocations. Do not derive a customer debit from an estimated cost; use the actual ONCE quote and final result. Pricing, fee policy, and whether customer balances may be reserved while an Admin submits are business decisions not established by the repository.

### Webhook inbox

Propose a restricted webhook inbox/receipt table storing event type, ONCE release ID, `occurredAt`, a payload digest, processing state, received/processed timestamps, and a minimal payload or encrypted/retention-limited copy if required. The published examples do not document a stable event ID; do not add a pretend ONCE `event_id`. Use a unique digest-based retry key only after confirming the real delivery shape.

## RLS and grants plan

- Reuse current RLS where it is correct; do not duplicate `releases`, `release_tracks`, or `approval_requests`.
- Bind release owner and Label/Producer entity using validated foreign-key relationships, not client-supplied role strings.
- Keep `owner_id` immutable to normal users; Admin assignment must use a narrowly scoped database function/policy.
- Make ONCE IDs, cost, quote/submission state, webhook processing, and ledger writes server-owned; clients should not be able to forge them.
- Admin reads should be explicit and database-enforced.
- Restrict ledger and webhook inbox access to Admin/server paths, with no broad client `UPDATE` grants.
- Add Storage object policies only after bucket/path ownership is designed. The repository currently contains no Storage bucket or policy migration.

## Migration safety

All schema changes in this plan are proposals. Review the live schema and applied migration history first. Prepare additive, reversible migrations where possible, test them on a non-production project, and request explicit approval before applying any migration to production. Never drop or rewrite existing data as part of this phase.

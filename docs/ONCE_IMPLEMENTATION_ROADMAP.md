# ONCE integration implementation roadmap

**Audit date:** 2026-12-18  
**Current phase:** Phase 1 — read-only audit complete  
**Rule:** Stop after this phase. Do not implement, deploy, migrate a live database, submit a release, register a webhook, or purchase credits without the approvals described below.

## Phase 1 — Read-only audit (this deliverable)

Completed from the current repository and public ONCE documentation:

- Inspected package/dependencies, Supabase client, authentication, role/router flow, database services, migrations/RLS, all 15 release-builder form pages, current dashboard renderers, preview modules, and current ONCE endpoint documentation.
- Identified that the current worktree has no Edge Functions, Storage upload implementation, or ONCE client.
- Created the requested architecture, endpoint mapping, database schema plan, security plan, and roadmap.

No application files, migrations, database records, secrets, or ONCE account state were changed. No authenticated ONCE operation was called.

## Phase 2 — Business/schema decisions (approval required before implementation)

Resolve these facts with the product owner:

1. Does current `artist` mean Label, or is an Artist a catalog entity owned by a separate Label account?
2. What is the canonical Label/Producer owner ID for releases and internal ledger entries?
3. What SwarMantra customer-credit/debit, refund, markup/service-fee, and payout policies apply?
4. Which initial ONCE controls are Admin-only, and what two-person/confirmation controls are required for checkout and auto-reload?
5. Which user-facing Label/Producer navigation should remain while mapping the current `artist` UI?

Review the live Supabase schema, applied migrations, RLS, grants, and Storage from a read-only administrative channel. The repository alone cannot prove live state. Confirm exact authenticated ONCE `release-schema` response using a secure environment without sharing the PAT.

**Gate:** User approves the ownership model, credit policy, and schema plan before any migration is authored.

## Phase 3 — Additive schema and RLS proposal

- Extend existing `releases`/`release_tracks` rather than duplicating them.
- Add explicit ownership and ONCE status identifiers only after confirming the owner model.
- Design the internal ledger, submission outbox/job, and webhook inbox with unique idempotency and server-only writes.
- Add private Storage bucket/object policies and any missing constraints/RPCs additively.
- Test migration scripts on a non-production Supabase project and inspect results.

**Gate:** Explicit approval before applying any migration to the live database. Never drop or rewrite user data.

## Phase 4 — Secure Edge Function foundation

- Create Supabase Edge Functions and store `ONCE_ACCESS_TOKEN` as a function secret.
- Verify Supabase JWT and profile role in each handler; require Admin for central account/credit endpoints.
- Implement a narrowly scoped ONCE HTTP client using the documented base URL/error envelope and safe logging.
- Add endpoint allowlists, timeouts, response validation, rate-limit handling, and tests for unauthorized/cross-owner requests.
- Add no UI action that can submit, auto-reload, or purchase credits at this phase.

**Gate:** Test with non-production configuration and no real ONCE submission or purchase.

## Phase 5 — Metadata and asset preparation

- Map all 15 existing builder steps to the exact official release/track schema.
- Resolve gaps: release date currently optional, track titles are newline text, one local audio file is offered even for multiple tracks, credits/metadata are incomplete, and static store labels are not ONCE IDs.
- Persist draft metadata and files using owner-scoped Supabase Storage policies.
- Implement ONCE metadata discovery, file import or documented chunk session, AI detection, ACR check, and draft mirror as approved.
- Ensure assets and owner mappings are verified server-side.

**Gate:** Test with synthetic assets/test data; do not submit any release.

## Phase 6 — Admin approval, quote, and submission

- Keep internal approval in the current Admin review workflow.
- Atomically enqueue only approved releases.
- Admin requests a fresh `/releases/quote`; UI shows official quote and `balance.covered`/shortfall.
- Require explicit confirmation before `POST /releases`.
- Persist response/ONCE ID, safe billing results, and ambiguous outcomes in a queue.
- Reconcile unknown request outcomes before retrying; do not rely solely on browser button disabling.

**Gate:** Explicit user approval before any real ONCE submission, which may charge credits.

## Phase 7 — Webhooks and reconciliation

- Register `release.status_changed` and `release.approved` only after a HTTPS receiver is deployed and reviewed.
- Store the signing secret in Supabase Edge Function Secrets.
- Verify the exact raw-body signature per official docs and persist before acknowledging.
- Process duplicate deliveries safely, track failures, and run scheduled reconciliation using `/status` and `/job`.

**Gate:** Explicit approval before registering production webhook endpoints or changing ONCE webhook settings.

## Phase 8 — Dashboards and internal finance

- Admin: central profile/balance/transactions/pricing, checkout/auto-reload controls, approved/submitted records, status, failures, webhook logs.
- Label/Producer: own releases, internal review state, ONCE status, owner-specific credit/cost records only.
- Add the internal ledger with database transaction/concurrency tests. Keep ONCE account balance, ONCE transaction history, customer payments, allocations, fees, and revenue separate.
- Add analytics/royalties only after confirming ONCE rollout availability and how central-account reports map to SwarMantra owners/payees.

## Phase 9 — Final validation and rollout

Run unit/contract tests, RLS and cross-tenant tests, storage policy tests, duplicate/concurrency tests, webhook signature/replay tests, and build/browser console checks. Validate no secrets in generated assets. Use a staging account/project first. Document monitoring, token rotation/revocation, webhook recovery, and reconciliation procedures.

## Phase gates and non-actions

The current request explicitly stops after Phase 1. This roadmap is not approval for later phases. In particular:

- Do not deploy functions or apply live migrations without explicit approval.
- Do not make a chargeable ONCE submission, checkout, or auto-reload change without explicit approval.
- Do not register or delete ONCE webhooks without explicit approval.
- Do not create per-user ONCE accounts, OAuth flows, or partner provisioning.
- Do not fabricate analytics, royalties, credit transactions, or store delivery states.

# SwarMantra central ONCE account architecture

**Audit date:** 2026-12-18  
**Phase:** 1 — read-only audit and proposed architecture  
**Implementation status:** No ONCE integration exists in the inspected worktree. This document proposes a design; it does not authorize implementation or live operations.

## Confirmed business model

- One ONCE account and one Personal Access Token (PAT) serve the SwarMantra platform.
- Labels and Producers do not connect individual ONCE accounts and do not receive ONCE credentials.
- ONCE credits, purchases, submissions, and delivery belong to that central account.
- SwarMantra must separately record release ownership and any internal customer charges or credit allocations.
- The internal SwarMantra Admin approval must complete before an ONCE quote/submission workflow can proceed.
- No partner account provisioning, per-user OAuth, or ONCE account creation is in scope.

## Current repository findings

The current frontend is Vite, vanilla JavaScript, HTML, and CSS. Supabase Auth and a browser Supabase client are present. The active role set in the current source is `admin`, `artist`, and `producer`; the current source contains `src/artist/`, and the latest migration renames `labels` to `artists` and changes the role check accordingly. This does not yet match the requested Label/Producer ownership model and requires a business-model mapping before implementation.

The project currently has:

- Supabase table operations in `src/shared/services/database-service.js`.
- RLS and internal approval SQL in `supabase/migrations/`.
- A 15-step release builder in `src/release-builder/`.
- Internal release review states such as `draft`, `submitted`, `approved`, `rejected`, and `corrections_required`.

The project does **not** currently have:

- A `supabase/functions/` directory, Edge Function entry point, or Supabase CLI configuration.
- ONCE REST API calls or an ONCE server-side client.
- Supabase Storage upload code, a repository-defined Storage bucket, or Storage object policies.
- An ONCE release ID, ONCE status synchronization, a submission queue, an ONCE webhook receiver, or a customer credit ledger in the visible schema.

The configured Supabase publishable key is used by the browser client. No ONCE PAT or Supabase service-role key was found in the inspected source. The remote Supabase project was not queried, so the state of live tables, RLS, Storage, secrets, and deployed functions is unverified.

## Proposed component boundaries

```text
Label / Producer browser
    │ Supabase Auth session; owner-scoped database/storage access
    ▼
SwarMantra UI ───────────── Supabase PostgreSQL
    │                         ├─ internal releases and tracks
    │                         ├─ Admin review and notifications
    │                         ├─ internal credit ledger (proposed)
    │                         └─ submission queue / webhook inbox (proposed)
    │
    ├─ authenticated, owner-scoped file upload ──► private Supabase Storage
    │
    └─ Admin-only invocation ──► Supabase Edge Functions
                                  ├─ validates Supabase caller and ownership
                                  ├─ reads/writes platform records as authorized
                                  ├─ reads ONCE_ACCESS_TOKEN from function secrets
                                  └─ calls https://once.app/v1
```

The PAT must exist only as a Supabase Edge Function secret. Browser requests must never contain the PAT. Edge Functions must derive the caller from the verified Supabase JWT, read the authoritative profile role from the database, and verify the release owner/status before every release operation. Client-supplied role, owner, or approval status is not authorization.

## Target release lifecycle

Keep internal review and external distribution as distinct state dimensions:

1. Label/Producer creates and edits a SwarMantra draft.
2. The release builder validates metadata and stores assets privately.
3. The creator submits the release into SwarMantra Admin review.
4. An Admin approves or rejects the internal release using the existing review workflow.
5. Only an approved release may be quoted against the central ONCE balance.
6. Admin sees the exact ONCE quote, including `balance.covered` and `balance.shortfallCredits`.
7. An explicit Admin action submits the approved release to ONCE. Submission can charge the central account.
8. SwarMantra records the ONCE release identifier and submission response, then synchronizes the asynchronous job and delivery status.
9. Webhook events and scheduled reconciliation update ONCE distribution state without changing the internal review decision.

Do not represent the two dimensions with one `status` field. “Approved by SwarMantra” is not “approved by ONCE”; neither means “live at all stores.” Display “Live” only when ONCE delivery data confirms it. Preserve per-store states for partial delivery.

An ONCE quote is a live price/balance check, not a credit reservation. The quote and submission can be separated by balance changes; no reservation capability was found in the official API. Re-check the quote immediately before the explicit submission action and record the actual submission response. Never compute the final charge in client code.

## Dashboard boundaries

### Admin

- Central account profile, credit balance/transactions, pricing, checkout, and auto-reload controls.
- ONCE quote and submission controls only for internally approved releases.
- ONCE release identifiers, job state, aggregate/per-store status, and failures.
- Webhook and reconciliation health.
- Internal customer credit ledger and SwarMantra payment data kept separate from ONCE records.

### Label and Producer

- Only their own SwarMantra releases, drafts, review state, ONCE status, and internal cost/credit records.
- No ONCE connection-management controls, PAT, central profile credentials, or central purchase/payment-method controls.
- Analytics and royalties are shown only after real source data is integrated and ownership/payout semantics are verified.

Current source has an Artist dashboard rather than a Label dashboard. The proposed Label surface must not be implemented by silently treating Artist as Label; confirm the entity and account mapping first.

## Audit limits and evidence

This is a repository/source and public-documentation audit. No live Supabase schema or policies were inspected, no Supabase migration was applied, and no authenticated ONCE request was made. The authenticated ONCE `GET /v1/release-schema` returned 401 during the earlier inspection; the PAT was not supplied or used.

Relevant source: [README.md](../README.md), [supabase-config.js](../supabase-config.js), [src/auth/auth.js](../src/auth/auth.js), [src/shared/navigation/menus.js](../src/shared/navigation/menus.js), [src/shared/services/database-service.js](../src/shared/services/database-service.js), [src/shared/state/release-draft.js](../src/shared/state/release-draft.js), and [supabase/migrations/](../supabase/migrations/).

Official references: [ONCE API index](https://once.app/v1), [OpenAPI 3.1 document](https://once.app/v1/openapi.json), [REST API overview](https://docs.once.app/rest-api), [Authentication](https://docs.once.app/rest-api/authentication), [Uploads](https://docs.once.app/rest-api/uploads), [Releases](https://docs.once.app/rest-api/releases), and [Status/Webhooks](https://docs.once.app/rest-api/status).

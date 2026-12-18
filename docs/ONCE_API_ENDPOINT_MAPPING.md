# ONCE API endpoint mapping

**Audit date:** 2026-12-18  
**Purpose:** Map the official ONCE REST surface to the requested central-account workflow. This is a read-only inventory, not an implementation.

## Authentication and contract notes

- Base URL: `https://once.app/v1`.
- The OpenAPI document identifies bearer authentication with `once:mcp` access. The selected architecture uses one central PAT stored only in Supabase Edge Function Secrets.
- No partner provisioning or per-user OAuth is planned. The `/accounts`, `/auth/authorize`, `/auth/token`, and `/agent-auth/*` operations are outside the approved business model.
- The REST API documents stable error envelopes with `type`, `code`, and `message`. Rate-limit responses are `429`; honor `Retry-After`/`retryAfterSeconds`. Do not return or log the bearer token.
- `GET /v1/release-schema` is authoritative for required submission fields. It required authentication in the inspected OpenAPI; the audit request returned `401` because no token was available. Do not invent its full example or validation rules.
- The REST overview marks metadata rules, stores, and pricing as public, while some corresponding OpenAPI operations inherit global bearer security unless explicitly overridden. Resolve this documentation discrepancy against ONCE before relying on unauthenticated access.

## Endpoint inventory

| Group | Method and path | Official purpose | Proposed SwarMantra use |
|---|---|---|---|
| Discovery | `GET /v1` | API index | Operational discovery only |
| Discovery | `GET /v1/openapi.json` | OpenAPI 3.1 contract | Contract review/tests; do not generate guesses from undocumented behavior |
| Discovery | `GET /v1/status` | Service liveness | Optional monitoring |
| Metadata | `GET /v1/metadata-rules` | Metadata policy hitlist | Show/validate release metadata policy; public per overview |
| Metadata | `GET /v1/release-schema` | Required fields and example payload | Server-side payload/validation reference; authenticated; not retrieved in this audit |
| Metadata | `GET /v1/distribution-stores` | Store IDs, defaults, selection semantics | Populate store selection with official IDs; overview says public, OpenAPI security inheritance is ambiguous |
| Metadata | `GET /v1/language-script-codes` | Valid language/script pairs | Validate non-Latin metadata; bearer security inherited in OpenAPI |
| Pricing | `GET /v1/pricing` | Per-credit cost, bundles, auto-reload | Admin central-account pricing display; overview says public, OpenAPI security inheritance is ambiguous |
| Central account | `GET /v1/me` | Authenticated account profile | Admin-only connection check and account display |
| Central account | `GET /v1/me/credits` | Balance, aggregates, recent transactions | Admin-only central balance/transaction display |
| Central account | `GET /v1/me/autoreload` | Current auto-reload configuration | Admin-only settings display |
| Central account | `POST /v1/me/autoreload` | Enable/disable/reconfigure auto-reload | Admin-only action; payment method and threshold are consequential controls |
| Central account | `POST /v1/credits/checkout` | Create Stripe credit checkout | Admin-only; user confirmation required before purchase |
| Files | `POST /v1/files` | Small JSON/base64 file upload | Small assets only; docs cap binary payload at about 3 MB |
| Files | `POST /v1/files/from-url` | Import from a URL | Server-side import from an authorized, short-lived URL; docs recommend it for automated pipelines |
| Files | `POST /v1/uploads` | Create large-file chunked upload session | Large assets; browser streams chunks directly to returned endpoint using the returned scoped upload token/header |
| Audio intelligence | `POST /v1/audio/ai-detection` | AI classification for uploaded audio | Optional validation/billing metadata; docs specify `file_url`, optional `file_name`, `release_id`, `conversation_id`, `track_index` |
| Audio intelligence | `POST /v1/audio/acr-check` | Pex Search / Identify Music registry match | Rights-review signal; docs say audio upload triggers a background check and the result is cached |
| Cover art | `POST /v1/cover-art` | Generate/edit album art | Optional, Admin-controlled product feature; documented body includes prompt and optional base image inputs |
| Drafts | `POST /v1/drafts` | Upsert ONCE work-in-progress snapshot | Optional ONCE-side draft mirror; use `release_id` for subsequent updates |
| Quote | `POST /v1/releases/quote` | Price tracks against live balance without submitting/charging | Admin action after internal approval; use returned `balance.covered`, `shortfallCredits`, `submittable`, and blockers |
| Releases | `POST /v1/releases` | Submit release for distribution; returns `201` | Admin-only, after approval and quote review; central account is charged |
| Releases | `GET /v1/releases?limit=...` | Recent ONCE releases | Reconciliation/reference; internal records remain authoritative for SwarMantra ownership |
| Releases | `GET /v1/releases/:id` | Merged ONCE metadata | Admin diagnostics and metadata reconciliation |
| Status | `GET /v1/releases/:id/status` | Aggregate and store delivery status | Reconciliation and dashboard state; preserve store-level statuses |
| Status | `GET /v1/releases/:id/job` | Background job state/errors | Admin diagnostics and retry/reconciliation decisions |
| Reporting | `GET /v1/royalties/summary` | Aggregated royalty statement values | Later phase; endpoint can return `403 royalty_exports_not_enabled` while rollout is pending |
| Reporting | `GET /v1/royalties/lines` | Paged/csv royalty lines | Later phase; central account’s statements are not automatically Label/Producer entitlements |
| Reporting | `GET /v1/analytics/streams` | Streams CSV by day/release/track/store | Later phase; never treat stream counts as money |
| Reporting | `GET /v1/analytics/summary` | Catalog streaming KPIs/series | Later phase |
| Reporting | `GET /v1/releases/:id/analytics` | Per-release analytics | Later phase; documented `409` if release never reached a store |
| Webhooks | `GET /v1/webhooks` | List endpoints; secrets not returned | Admin operations/monitoring |
| Webhooks | `POST /v1/webhooks` | Register HTTPS endpoint, returns one-time signing secret | One-time Admin setup; secret must be stored as an Edge Function secret |
| Webhooks | `PATCH /v1/webhooks/:id` | Change active state/subscriptions | Admin operations |
| Webhooks | `DELETE /v1/webhooks/:id` | Delete endpoint | Admin operations with confirmation |
| Extra release operations | `POST /v1/releases/bulk-edit` | Preview/apply catalog metadata changes | Not part of initial release pipeline |
| Extra release operations | `POST /v1/releases/:id/distribute` | Add stores to an already distributed release | Future controlled Admin feature |
| Extra release operations | `POST /v1/releases/:id/takedown` | Request takedown | High-impact future Admin feature; explicit confirmation required |
| Extra release operations | `PUT /v1/releases/:id/stores` | Set future store targeting | Future controlled Admin feature |
| Extra release operations | `GET/PUT /v1/releases/:id/ugc-policies` | Read/set UGC monetization policy | Future feature; exact per-store policy catalog must be used |
| Out of scope | `POST /v1/fraud/score` | Fraud score; requires `once:fraud` | Not required for release distribution |
| Out of scope | `/v1/accounts`, `/v1/auth/authorize`, `/v1/auth/token`, `/v1/agent-auth/*` | Partner/user provisioning and OAuth/agent credential flows | Explicitly excluded by central-account requirements |

The OpenAPI path descriptions for some operations (notably `/files`, `/files/from-url`, `/uploads`, and some audio actions) do not fully declare request-body schemas. Use the linked official Uploads and AI Detection documentation for the documented contracts; do not infer missing fields.

## Release payload facts from OpenAPI and official docs

OpenAPI marks `release.title`, `release.primary_artist_name`, `release.genre`, `release.release_date`, and `release.cover_art_file_url` required. Each track requires `title`, `audio_file_url`, `explicit_flag`, and `writers`. The current release builder does not collect or persist all of these reliably.

OpenAPI documents optional-but-important fields including store IDs, label, C/P credits, `track_type`, contributors, language/script codes, ISRC, UPC, lyrics, and localized metadata. The Releases guide recommends providing store selection, label, copyright credits, track type, and role credits explicitly for new clients.

`POST /v1/releases/quote` must receive the tracks intended for submission. The Releases guide says not to independently compute the final bill: gate submission on `balance.covered`; the quote is non-charging and is not a reservation.

## Upload protocol facts

- `POST /files` uses JSON base64 and is only suitable for small assets (about 3 MB binary).
- `POST /files/from-url` asks ONCE to import a URL; the guide recommends it for server-to-server pipelines.
- `POST /uploads` creates a chunked session. The response provides `session_id`, `upload_token`, `upload_header_name`, `chunk_endpoint`, `complete_endpoint`, and sizing. Upload chunks directly to the returned endpoint, then complete the session with the documented fields and same upload token.
- The chunk upload token is distinct from the central PAT. Do not log either token. Do not route large binary chunks through a typical Edge Function request unless the platform limits are verified.

## Webhook contract facts

Official Status documentation describes `release.status_changed` and `release.approved`. It documents headers `x-once-event` and `x-once-signature`; the latter is `sha256=<hex>` for HMAC-SHA256 of the raw request body using the endpoint’s signing secret. Verify the raw body before parsing/trusting it.

The published sample payload has `event`, `releaseId`, release/status fields, store statuses, and `occurredAt`; it does not document a stable event-ID field. Deduplication must therefore not assume an undocumented event ID. A body digest plus event/release identifiers is a possible local idempotency key, subject to confirmation against real deliveries. Docs state two retries, auto-disable after 20 consecutive failures, and suppression of an identical event for the same release after recent delivery.

## Official sources

- [API index](https://once.app/v1)
- [OpenAPI 3.1](https://once.app/v1/openapi.json)
- [REST overview](https://docs.once.app/rest-api)
- [Authentication](https://docs.once.app/rest-api/authentication)
- [Uploads](https://docs.once.app/rest-api/uploads)
- [AI Detection](https://docs.once.app/rest-api/ai-detection)
- [Releases](https://docs.once.app/rest-api/releases)
- [Status and webhooks](https://docs.once.app/rest-api/status)
- [Reporting](https://docs.once.app/rest-api/reporting)

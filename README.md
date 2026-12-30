# Desper — Zero-Markup WhatsApp Sales CRM & Oct-2026 Cost Guard

Multi-tenant WhatsApp Business Cloud API CRM built for sales teams and digital agencies — direct Meta billing (**0% message markup**), live post-October-2026 cost protection, vertical sales playbooks, and full workspace data ownership.

![Next.js 16.4.6](https://img.shields.io/badge/Next.js-16.4.6-17181A?logo=nextdotjs)
![React 19.2.4](https://img.shields.io/badge/React-19.2.4-17181A?logo=react)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-FFD426?logo=supabase&logoColor=17181A)
![License: MIT](https://img.shields.io/badge/License-MIT-E5E7EB.svg)

---

## Core Platform Capabilities

- **Shared Team Inbox:** Multiple agents on official WhatsApp Business Cloud API numbers with conversation assignment, status tracking, internal notes, media/voice handling, and live session window indicators.
- **Oct-2026 Cost Guard:**
  - Per-number monthly free service reply meter (1,000 free replies/month/number) and 72-hour Click-to-WhatsApp (CTWA) free entry window detection.
  - One-Message Reply Condenser to prevent double-texting charges after the free pool is exhausted.
  - Pre-submit Utility Template Category Guard flagging promotional keywords before Meta reclassifies templates to Marketing rates (7.5x cost).
  - Pre-send Broadcast Cost Estimator (by country rate card + 18% GST estimate) and plain-language Meta delivery error diagnostics.
- **Sales Pipelines & Vertical Playbooks:** Kanban pipelines linked to conversations, 1-click draft playbooks (Real Estate, Coaching Institutes, Interior/B2B), instant sandbox onboarding, and stalled-deal / unanswered-chat SLA alerts.
- **Broadcasts & No-Code Automations:** Meta-approved template broadcasts with per-recipient variable substitution, chunked resume safety, and delivery/read tracking, plus visual Flows and event-driven automations (inbound, keyword, contact, and schedule triggers; branches, waits, tags, webhooks).
- **BYO-Key AI Assistant & RAG Knowledge Base:** Bring your own OpenAI or Anthropic key (encrypted at rest, zero per-seat AI markup) for 1-click reply drafts, capped auto-replies with human handoff, and hybrid knowledge retrieval (Postgres full-text + `pgvector`).
- **Multi-WABA & Agency Suite:** Multi-number `phone_number_id` routing, workspace WABA switcher, public Oct-2026 TCO Savings Calculator (`/calculator`), dated competitor comparisons (`/compare/[slug]`), and 20% recurring agency referral tracking.
- **Desper Switch Migration Hub:** Platform CSV presets (WATI, Interakt, AiSensy, WhatsApp Business App), E.164 normalization, deduplication modes, DPDP opt-in consent attestation, failed-row export, and Meta template parity reconciliation.
- **Commercial Billing & Zero Lock-In:** Razorpay INR subscriptions (`Starter ₹499`, `Growth ₹999`, `Business ₹1,999`, `Agency ₹3,999` + optional `₹2,499` Guided Setup add-on; 0% Meta markup), server-side quota enforcement, 1-click cancellation, and unrestricted CSV/JSON workspace export.
- **Monthly ROI Receipts & Health Monitoring:** Automated monthly won-deals and savings summaries via Resend plus WhatsApp quality rating (`GREEN`/`YELLOW`/`RED`) drop alerts.
- **Public REST API & MCP Server:** Scoped, revocable API keys for `/api/v1` (see [docs/public-api.md](./docs/public-api.md)) and a Model Context Protocol server in [`mcp-server/`](./mcp-server) for Claude, Cursor, and AI workflows (see [docs/mcp.md](./docs/mcp.md)).

---

## Tech Stack

- **App:** Next.js `16.4.6` (App Router, Turbopack), React `19.2.4`, TypeScript `^6`, Tailwind CSS v4
- **Data & Auth:** Supabase (Postgres, Auth, Storage, Realtime, RLS, `pgvector`)
- **Messaging & Integrations:** Meta WhatsApp Cloud API, Razorpay `^2.9.9`, Resend `^6.51.2`, Zod `^4.6.7`
- **Testing & Runtime:** Vitest `^5.1.2` (`247` test files), Node.js `24.x`

---

## Local Setup

```bash
npm install
cp .env.example .env.local   # populate Supabase, Meta, Razorpay, Resend, ENCRYPTION_KEY & CRON_SECRET
npm run dev                  # starts on http://localhost:3001
```

Open <http://localhost:3001> (redirects to `/login` or `/dashboard` if authenticated).

- **UI Locales:** Ships with English, Korean, Brazilian Portuguese, and Spanish (`NEXT_PUBLIC_APP_LOCALE=en|ko|pt|es`; catalogues live in `messages/`).
- **Containers:** See [docs/docker.md](./docs/docker.md) for Dockerfile and Docker Compose usage.

---

## Verification & Quality Checks

```bash
npm run lint
npm run typecheck
npx vitest run
npm run build
node --env-file-if-exists=.env.local scripts/check-schema.mjs --include-commercial
```

---

## Production Deployment & Operations

Desper runs on any Node.js `24.x` host (Vercel Pro or Google Cloud Run via `output: "standalone"` and `node:24-alpine` `Dockerfile` with offline `geoip-country` resolution and `/api/health`) paired with **Supabase Pro** (recommended for sub-daily crons, daily DB backups, and zero idle auto-pause). See [docs/vercel-deployment.md](./docs/vercel-deployment.md).

- **Scheduled Workers:**
  - **GitHub Actions Free Cron (`.github/workflows/crons.yml`, primary for hourly jobs):** runs at `:30 UTC` every hour (hits `02:30 UTC` = `8:00 AM IST` sharp for clinic owner reports) and triggers `/api/health`, `/api/workers/check-sla`, `/api/workers/send-appointment-reminders`, `/api/workers/send-clinic-daily-report`, `/api/automations/cron`, `/api/flows/cron`, and monthly `/api/workers/send-roi-receipts` (days 1–3, `03:30 UTC`).
  - **Vercel Crons (`vercel.json`):** free-tier fallback covering daily jobs (`check-sla`, `send-roi-receipts`, `automations/cron`, `flows/cron`, `send-appointment-reminders`). All workers export `GET`/`POST` authenticated via `Authorization: Bearer <CRON_SECRET>`.
- **Clinic Automation & Growth Differentiators:** In-chat WhatsApp booking/reschedule/cancel bot, smart waitlist (first-`YES`-wins atomic slot claim), dual `24h + 1h` reminders, no-show recovery nudges, 8:00 AM daily clinic owner report, `0–100` pre-send WhatsApp Number Ban Shield, free broadcast retargeting cohorts, CTWA ad-to-sale attribution (INR/USD separate), and shareable Bill Leak Audit (`/calculator`).
- **Runtime Flags:**
  - `ENFORCE_PLAN_LIMITS`: set `true` to enforce subscription entitlements (`false` to bypass immediately).
  - `ASYNC_WEBHOOK_QUEUE`: keep `false` (uses instant `after()` delivery) unless a persistent sub-minute worker invokes `/api/workers/process-webhooks`.
- **Multiple WABAs:** Supports multiple WhatsApp numbers per account with explicit `phone_number_id` routing; `META_APP_SECRET` accepts comma-separated app secrets if spanning multiple Meta Apps ([docs/multi-waba.md](./docs/multi-waba.md)).
- **Encryption Key Rotation:** Rotate stored credentials safely using `ENCRYPTION_KEYS` and `npm run secrets:reencrypt` before retiring older keys ([docs/encryption-key-rotation.md](./docs/encryption-key-rotation.md)).
- **Auth Redirects:** Configure your production domain and `/auth/callback` in Supabase Auth URL settings so confirmation and password-reset links return to your live domain ([docs/auth-emails.md](./docs/auth-emails.md)).
- **Troubleshooting:** See [docs/whatsapp-connection-troubleshooting.md](./docs/whatsapp-connection-troubleshooting.md).

---

## Security & Compliance

- **Tenant Isolation & Consent:** Row-Level Security (RLS) enforced across all `56` tables (`84` SQL migrations, `001`–`086`); `6` server-only webhook/billing/dedup/session tables deny direct anon/auth access and restrict writes to `service_role`; inbound WhatsApp `STOP`/`START` keywords persist `consent_status` and exclude opted-out contacts from broadcasts (fail-closed) and AI auto-replies.
- **Crypto & Transport:** AES-256-GCM credential encryption, constant-time (`crypto.timingSafeEqual`) raw-body HMAC verification on Meta and Razorpay webhooks, CSP headers, and private Supabase Storage buckets (`avatars`, `flow-media`, `chat-media`).
- **Zero Lock-In Guarantee:** Inbound webhook ingestion, historical inbox viewing, and full workspace data export remain accessible regardless of subscription status.
- **Stable Protocol Identifiers:** Existing public API key prefix (`wacrm_live_`), signed webhook headers (`X-Wacrm-Event`, `X-Wacrm-Webhook-Id`, `X-Wacrm-Signature`), and MCP package identifier (`wacrm-mcp`) remain supported for backward compatibility; `mcp-server/` accepts both `ZEST_*` (preferred) and `WACRM_*` env vars.

---

## License & Attribution

Licensed under the [MIT License](./LICENSE). See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for upstream open-source attribution and Desper commercial additions.

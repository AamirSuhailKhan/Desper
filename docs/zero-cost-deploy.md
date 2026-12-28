# Desper Low-Cost Production Stack (`$0` → `~$25/mo`)

Run Desper cleanly without paying **\$20/mo for Vercel Pro**, without breaking **Supabase Auth / RLS**, and without paying double payment fees in India.

---

## 1. Recommended Stack

| Layer | Pre-Revenue / Testing | Live Paying Customers | Why |
| --- | --- | --- | --- |
| **App Hosting** | Google Cloud Run (`min-instances=0`) — **\$0** | Cloud Run (request-based, `max-instances=3`) — **\$0–\$5** | Existing `Dockerfile` builds Next.js 16 standalone; 2M req/mo free tier. |
| **DNS / SSL / Geo** | Cloudflare Free — **\$0** | Cloudflare Free — **\$0** | Automatically sets `cf-ipcountry` (already read by `src/lib/geo.ts`). |
| **Scheduled Crons** | `.github/workflows/crons.yml` (hourly) — **\$0** | Same (or Google Cloud Scheduler 3 free jobs for 15-min SLA) — **\$0** | Replaces Vercel Pro crons; ~720 min/mo fits inside private-repo 2,000 free min/mo. |
| **Database + Auth** | Supabase Free — **\$0** | **Supabase Pro — \$25/mo** | Free pauses after 7 days idle & has no daily backups; upgrade day 1 of paid customers. |
| **Email** | Resend Free (3,000/mo, 100/day cap) — **\$0** | Resend Free — **\$0** | `resend` package is already installed. |
| **India Billing** | Razorpay (`2% + 18% GST = 2.36%`) | Razorpay (`2.36%`) | Dodo Payments costs `4% + $0.15 (+0.5% subs)` — nearly 2× Razorpay in India. |
| **Media Storage** | Supabase Storage Free (1 GB / 5 GB egress) — **\$0** | Supabase Storage (or R2 once egress grows) — **\$0** | See Section 4 before switching to R2. |
| **Domains** | `.com` on Cloudflare Registrar; `.in` via Dynadot/Porkbun → Cloudflare DNS | Same | Cloudflare Registrar bills at-cost USD, but does not support `.in`. |

> **Never migrate Desper off Postgres/Supabase to Cloudflare D1 or Clerk** — D1 lacks Postgres RLS/Auth/pgvector, and Clerk breaks single-platform Supabase Auth + RLS isolation.

---

## 2. Deploy to Google Cloud Run (`$0/mo` free tier)

1. Build & deploy from repo root (`wacrm-main/`):
   ```bash
   gcloud run deploy desper \
     --source . \
     --region asia-south1 \
     --allow-unauthenticated \
     --min-instances 0 \
     --max-instances 3 \
     --memory 512Mi \
     --cpu 1
   ```
   *(Pass `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, and `NEXT_PUBLIC_APP_LOCALE` as build args if building via Docker locally — Cloud Run reads server-only secrets at runtime.)*
2. Set runtime secrets in **Cloud Run → Edit & Deploy → Variables & Secrets** (never bake secrets into `Dockerfile`):
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ENCRYPTION_KEY`
   - `META_APP_SECRET`
   - `CRON_SECRET` (random 32+ char string)
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and the 8 `RAZORPAY_PLAN_*` IDs
   - `RESEND_API_KEY`, `RESEND_FROM_EMAIL`
   - `ENFORCE_PLAN_LIMITS=true`
   - `ASYNC_WEBHOOK_QUEUE=false` (instant inbox via `after()`)
   - Optional: `MANAGED_AI_API_KEY` (zero-key built-in AI replies with hard monthly plan caps)
3. Map your custom domain in **Cloudflare Free DNS** (orange-cloud proxy ON, SSL/TLS mode **Full (strict)**) so Cloudflare sends `cf-ipcountry` automatically for INR/USD pricing.
4. Keep `min-instances=0` while starting out (avoid `~$9.86–$44.71/mo` idle instance charges).

---

## 3. Enable Free Scheduled Crons (`$0/mo`)

In **GitHub → Settings → Secrets and variables → Actions**, add:
- `APP_BASE_URL` → `https://your-domain.com` (no trailing slash)
- `CRON_SECRET` → exact same value set on Cloud Run / Vercel

Then trigger **Actions → Scheduled Jobs (Free Cron) → Run workflow** once manually to verify every endpoint returns HTTP `200`:
- `/api/health` (keeps Free Supabase active during testing)
- `/api/workers/check-sla`
- `/api/workers/send-appointment-reminders` (hourly instead of once a day!)
- `/api/automations/cron`
- `/api/flows/cron`
- `/api/workers/send-roi-receipts` (runs automatically on days 1–3 at `03:00 UTC`)

*(Need 15-minute SLA checks without spending extra GitHub minutes? Add 1 free job on Google Cloud Scheduler or cron-job.org hitting `/api/workers/check-sla`.)*

---

## 4. When to Add Cloudflare R2 (Do NOT Rewrite Prematurely)

Desper currently uploads WhatsApp media/PDFs directly from the browser using Supabase Storage RLS (`account-<uuid>/...`, private buckets `chat-media`, `flow-media`, `avatars`) and signs URLs via `src/lib/storage/media-access.ts`.

- **Stay on Supabase Storage right now:** Zero extra code, zero CORS/presigned-URL bugs, `$0` within **1 GB storage / 5 GB egress** (Free) and **100 GB storage / 250 GB bandwidth** (Pro).
- **Trigger to migrate to Cloudflare R2 (10 GB free, `$0` egress):** Only implement an R2 adapter (`@aws-sdk/client-s3` + presigned upload/delete route + `media-access.ts` signing branch + `mirror-inbound-media.ts` write branch) once Supabase monthly egress reaches **~2–3 GB on Free** or **~150 GB on Pro**.

# Zero-Cost Production Deployment, Security & Client Handover Guide

**Client:** Deore Tractor & Agricultural Services (देवरे ट्रॅक्टर व कृषी सेवा)  
**Owner:** Bharat Yashwant Deore  
**Location:** Kupkheda, Baglan, Nashik, Maharashtra, India  
**Monthly Infrastructure Target:** ₹0 / month (Free Tiers Only)

---

## 1. Zero-Cost Architecture Overview

| Layer | Free Provider | Key Details & Constraints |
|---|---|---|
| **Frontend** | Cloudflare Pages Free | Static React + Vite build (`dist/`), automatic HTTPS (`*.pages.dev`), automatic SPA routing (no `404.html` in `public/` or `dist/`). |
| **Backend** | Render Free Web Service | Dockerized FastAPI (`backend/render.yaml`, `backend/Dockerfile`). Sleeps after 15 minutes of inactivity (~50–60s cold start). Ephemeral local disk. |
| **Database** | Neon Free PostgreSQL | Managed serverless PostgreSQL (`DATABASE_URL` with `?sslmode=require`). Compute suspends after 5 minutes of inactivity; auto-wakes on connection. |
| **WhatsApp** | Manual `wa.me` links | `WHATSAPP_PROVIDER=manual`. Zero API cost. Customer initiates or owner manually replies using consent-checked `wa.me` links. |
| **Inquiry Assistant** | Offline KB Retriever | `AI_ASSISTANT_ENABLED=false`. Zero API cost. Deterministic grounded retrieval over `backend/data/kb/*.md`. |

**Project Isolation:** This codebase lives exclusively in `E:\Farming website` and does not share databases, credentials, sessions, or modules with any other project.

---

## 2. Neon Free PostgreSQL Setup & Connection

1. Create a free account under **client/owner ownership** at [neon.com](https://neon.com) (do not upgrade to a paid plan or enter payment details unless desired later).
2. Create a new project (choose nearest region, e.g., Singapore / Asia-Pacific if available on free tier) and keep the default PostgreSQL database (e.g., `neondb`).
3. Copy the **Pooled or Direct Connection String** from the Neon Dashboard (`postgresql://USER:PASSWORD@HOST.neon.tech/neondb?sslmode=require`).
   - Do **not** commit this URL to Git.
   - `backend/app/db.py` automatically normalizes `postgres://` / `postgresql://` to `postgresql+psycopg://`, enforces `sslmode=require` for non-local hosts, enables `pool_pre_ping=True`, limits pooling (`pool_size=3`, `max_overflow=2`, `pool_recycle=280`), and retries initial schema creation (`init_db`) / health checks (`check_db_connection`) if Neon compute is waking from suspension.
4. Set `DATABASE_URL` only in **Render Dashboard -> Environment Variables**.

### Data Safety, Backups & Restore (Mandatory on Free Tier)

Free plans should not be relied on for automated point-in-time recovery. Perform manual backups weekly (and before any update). Never place backup files inside `public/` or `dist/`.

1. **Export from Production (Portable JSON):**
   ```powershell
   cd backend
   set DATABASE_URL=postgresql://USER:PASSWORD@HOST.neon.tech/neondb?sslmode=require
   .\.venv\Scripts\python.exe scripts/db_backup.py export --file ..\backups\deore_prod_YYYYMMDD.json
   ```

2. **Full PostgreSQL Logical Dump (if PostgreSQL client tools are installed):**
   ```bash
   pg_dump "$DATABASE_URL" --no-owner --no-acl -Fc -f deore_prod_YYYYMMDD.dump
   ```

3. **Restore to Fresh Database (Idempotent JSON Restore):**
   ```powershell
   cd backend
   set DATABASE_URL=postgresql://USER:PASSWORD@NEW_HOST.neon.tech/neondb?sslmode=require
   .\.venv\Scripts\python.exe scripts/db_backup.py restore --file ..\backups\deore_prod_YYYYMMDD.json
   ```

4. **Backup Verification Schedule:**
   - Export after customer-heavy weeks or every Sunday.
   - Test restore once a month against a temporary local SQLite test file (`sqlite:///./data/restore_verify.db`) or temporary Neon branch, verify row counts in PostgreSQL/SQLite, and delete the temporary verification DB afterwards.

---

## 3. Render Free Backend Deployment

1. Push `E:\Farming website` to a private GitHub repository under owner/developer control (verify `git status` contains zero `.env`, `*.db`, or `backups/` files, and DOES include `backend/data/kb/*.md`).
2. In [Render Dashboard](https://render.com), choose **New -> Web Service** (or Blueprint using `backend/render.yaml`):
   - **Plan:** `Free` ($0/month)
   - **Runtime:** Docker (`rootDir: backend`)
   - **Health Check Path:** `/api/health`
3. Configure these **Render Environment Variables** (never put them in Git):
   - `ENVIRONMENT=production` (disables `/docs`, `/redoc`, `/openapi.json`, and forces `DEBUG=false`)
   - `DATABASE_URL=<your Neon PostgreSQL ?sslmode=require URL>`
   - `ALLOWED_ORIGINS=https://<your-pages-project>.pages.dev`
   - `WHATSAPP_PROVIDER=manual`
   - `AI_ASSISTANT_ENABLED=false`
   - `TRUST_PROXY_HEADERS=false`
   - `TRUSTED_PROXY_HOPS=1`
   - `TRUSTED_CLIENT_IP_HEADER=` *(empty)*
4. **Cold Start Behavior:** Render Free spins down after 15 minutes of inactivity. The first request after sleep takes ~50–60 seconds; the inquiry form shows a pending wake-up status (`savingPendingTitle` / `savingWakingHint`), waits with a 35s timeout and 1 automatic retry using an idempotent `client_request_id`, and never claims saved unless confirmed by the server. Do **not** configure uptime bots to artificially keep the service awake.

---

## 4. Cloudflare Pages Free Frontend Deployment

1. Build locally first to verify zero errors:
   ```powershell
   npm run build
   ```
2. In **Cloudflare Dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git** (or upload `dist/` via Wrangler if preferred later):
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Production Environment Variables:**
     - `NODE_VERSION=22.12.0` (matches `.node-version` and Vite 8 engine requirement)
     - `VITE_API_BASE_URL=<your deployed Render HTTPS URL>`
     - `VITE_SITE_URL=<your assigned Cloudflare Pages HTTPS URL>` (set once Pages URL is assigned, then re-trigger build for canonical/sitemap/robots metadata)
3. **SPA Routing:** Ensure **no `404.html`** exists in `public/` or `dist/`. Cloudflare Pages serves `/index.html` cleanly for client routes when `404.html` is absent.
4. After Pages assigns `https://<your-project>.pages.dev`, update `ALLOWED_ORIGINS` on Render to match that exact HTTPS origin and set `VITE_SITE_URL` in Cloudflare Pages before triggering the SEO rebuild.

---

## 5. Security Checklist & Known Concerns

### Verified Security Controls
- `ENVIRONMENT=production` forces `debug=False` and disables `/docs`, `/redoc`, and `/openapi.json`.
- Customer records and service inquiries remain private inside PostgreSQL: there are no public listing, search, export, or modification endpoints.
- Rate limiting on public inquiries and assistant chat (`20/min`); honeypot spam field, URL/XSS message filter, Indian mobile validation, and `client_request_id` + 5-minute duplicate guard on inquiries.
- Restricted `ALLOWED_ORIGINS` CORS policy (`GET`, `POST`, `OPTIONS`).
- `TRUST_PROXY_HEADERS=false` and `TRUSTED_CLIENT_IP_HEADER=""` prevent forged header spoofing unless verified later on live Render.
- No secrets stored in `VITE_*` variables or committed to `.env.example`.

### Remaining Concerns & Operational Realities
- **In-memory rate limiting:** Public rate limiters reset when a Render Free instance restarts.
- **Confirmed Owner Contact Details:** Phone/WhatsApp (`+91 9850607813`) and operating hours (`6:00 AM to 9:00 PM`) have been confirmed with **Bharat Yashwant Deore**.
- **Free-Tier Availability:** Render cold starts (~50–60s) and Neon auto-suspend (~1–2s wake) mean this setup is designed for low traffic (~2 concurrent customers) and does not provide a 24/7 SLA.
- **Live Cloud Integration Pending:** Production Neon PostgreSQL + Render + Cloudflare Pages live end-to-end checks can only be executed once the free accounts are connected and deployed with owner approval.

---

## 6. Owner Handover & Operations Guide

1. **Public Website URL:** Cloudflare Pages URL (`https://<assigned-project>.pages.dev` once deployed).
2. **Customer Inquiry Delivery:** Customers receive immediate WhatsApp handoff (`wa.me`) prefilled with inquiry details while confirmed submissions are stored safely in Neon PostgreSQL (`DT-XXXXX` reference code).
3. **Database Backups:** Run `scripts/db_backup.py export --file ...json` or `pg_dump "$DATABASE_URL"` regularly and store backups outside the repository.
4. **Restore Database:** Run `scripts/db_backup.py restore --file ...json` against the target `DATABASE_URL` (idempotent; skips existing records by phone/reference code).
5. **Change Business Information:** Update `src/config/business.ts` (frontend), Render environment variables (`BUSINESS_PHONE`, `WHATSAPP_NUMBER`, `OPERATING_HOURS_*`), and `backend/data/kb/01_business_and_location.md`, then redeploy.
6. **Change Services:** Update `src/config/services.ts`, `backend/app/schemas.py`, `backend/app/routes/public.py`, and `backend/data/kb/02_agricultural_services.md`, then test and redeploy.
7. **Update Environment Variables:**
   - Backend secrets/settings (`DATABASE_URL`, `ALLOWED_ORIGINS`): **Render Dashboard -> Service -> Environment** (triggers clean restart).
   - Frontend API endpoint (`VITE_API_BASE_URL`): **Cloudflare Pages -> Settings -> Environment Variables** (triggers new static build).

# Zero-Cost Production Deployment, Security & Client Handover Guide

**Client:** Deore Tractor & Agricultural Services (देवरे ट्रॅक्टर व कृषी सेवा)  
**Owner:** Bharat Yashwant Deore  
**Location:** Khupkheda, Baglan, Nashik, Maharashtra, India  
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
   Also download CSV exports regularly from the `/admin` dashboard (`Export CSV` button).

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
   - Test restore once a month against a temporary local SQLite test file (`sqlite:///./data/restore_verify.db`) or temporary Neon branch, verify row counts in `/admin`, and delete the temporary verification DB afterwards.

---

## 3. Render Free Backend Deployment

1. Push `E:\Farming website` to a private GitHub repository under owner/developer control (verify `git status` contains zero `.env`, `*.db`, or `backups/` files, and DOES include `backend/data/kb/*.md`).
2. In [Render Dashboard](https://render.com), choose **New -> Web Service** (or Blueprint using `backend/render.yaml`):
   - **Plan:** `Free` ($0/month)
   - **Runtime:** Docker (`rootDir: backend`)
   - **Health Check Path:** `/api/health`
3. Configure these **Render Environment Variables** (never put them in Git):
   - `ENVIRONMENT=production` (disables `/docs`, `/redoc`, `/openapi.json`, forces `DEBUG=false`, enforces explicit `ADMIN_SESSION_SECRET`)
   - `DATABASE_URL=<your Neon PostgreSQL ?sslmode=require URL>`
   - `ADMIN_USERNAME=admin`
   - `ADMIN_PASSWORD=<strong unique password chosen with owner>`
   - `ADMIN_SESSION_SECRET=<64-char random hex string>`
   - `ALLOWED_ORIGINS=https://<your-pages-project>.pages.dev`
   - `WHATSAPP_PROVIDER=manual`
   - `AI_ASSISTANT_ENABLED=false`
4. **Cold Start Behavior:** Render Free spins down after 15 minutes of inactivity. The first request after sleep takes ~50–60 seconds; the frontend displays a calm wake-up notice (`wakingServerNote`) after 3.5 seconds if submission is waiting on wake-up. Do **not** configure uptime bots to artificially keep the service awake.

---

## 4. Cloudflare Pages Free Frontend Deployment

1. Build locally first to verify zero errors:
   ```powershell
   npm run build
   ```
2. In **Cloudflare Dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git** (or upload `dist/` via Wrangler if preferred later):
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Production Environment Variable:**
     - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com`
3. **SPA Routing:** Ensure **no `404.html`** exists in `public/` or `dist/`. Cloudflare Pages automatically serves `/index.html` for `/admin` and client routes when `404.html` is absent.
4. After Pages assigns `https://<your-project>.pages.dev`, update `ALLOWED_ORIGINS` on Render to match that exact HTTPS origin (and update `public/robots.txt` / `public/sitemap.xml` when final URL is confirmed).

---

## 5. Security Checklist & Known Concerns

### Verified Security Controls
- Salted PBKDF2-HMAC-SHA256 admin password hashing (`ADMIN_PASSWORD` required, no hardcoded production fallback).
- HMAC-SHA256 signed bearer tokens with TTL expiry (`8 hours`) and database-backed token revocation (`revoked_tokens` table) persisting across Render restarts.
- All `/api/admin/*` routes, including `/api/admin/inquiries/csv` and `/api/admin/customers/{phone}`, require valid admin authentication.
- `ENVIRONMENT=production` blocks startup if `ADMIN_SESSION_SECRET` is empty, disables `debug`, and hides `/docs`, `/redoc`, and `/openapi.json`.
- Rate limiting on public inquiries/chat and admin login attempts; honeypot spam field + duplicate guard on inquiries.
- Restricted `ALLOWED_ORIGINS` CORS policy.
- No secrets stored in `VITE_*` variables or committed to `.env.example`.

### Remaining Concerns & Operational Realities
- **In-memory rate limiting:** Login and public rate limiters reset when a Render Free instance restarts.
- **Unverified Owner Business Details:** Phone/WhatsApp (`+91 9850607813`) and operating hours (`6:00 AM to 9:00 PM`) must be confirmed with **Bharat Yashwant Deore** before accepting live public inquiries.
- **Free-Tier Availability:** Render cold starts (~50–60s) and Neon auto-suspend (~1–2s wake) mean this setup is designed for low traffic (~2 concurrent customers) and does not provide a 24/7 SLA.
- **Live Cloud Integration Pending:** Production Neon PostgreSQL + Render + Cloudflare Pages live end-to-end checks can only be executed once the free accounts are connected and deployed with owner approval.

---

## 6. Owner Handover & Daily Operations Guide

1. **Public Website URL:** Cloudflare Pages URL (`https://<assigned-project>.pages.dev` once deployed).
2. **Admin Dashboard URL:** `<Website URL>/admin`
3. **How to Log In:** Visit `/admin`, enter `ADMIN_USERNAME` (default `admin`) and `ADMIN_PASSWORD`. Click **Logout** when finished on shared devices (immediately revokes token in database).
4. **How to View Inquiries:** After login, view totals at the top (New, Scheduled, Completed) and filter/search inquiries by village, phone, name, reference code, or status.
5. **How to Update Inquiry Status:** Open/select an inquiry row and update status (`New`, `Contacted`, `Pending Confirmation`, `Scheduled`, `In Progress`, `Completed`, `Cancelled`) and private owner notes, then click **Save**.
6. **How to Contact Customers on WhatsApp:** Click the manual WhatsApp follow-up link beside an inquiry (`WhatsApp Consent` is shown). Pre-filled Marathi/English text opens in WhatsApp for manual review and sending.
7. **How to Export Inquiries:** Click **Export CSV** in `/admin` to download a spreadsheet of all inquiries.
8. **How to Back Up Database:** Export CSV from `/admin` weekly, or run `scripts/db_backup.py export --file ...json` / `pg_dump` to store a full backup outside the repo.
9. **How to Restore Database:** Run `scripts/db_backup.py restore --file ...json` against the target `DATABASE_URL` (idempotent; skips existing records by phone/reference code).
10. **How to Change Business Information:** Update `src/config/business.ts` (frontend), Render environment variables (`BUSINESS_PHONE`, `WHATSAPP_NUMBER`, `OPERATING_HOURS_*`), and `backend/data/kb/01_business_and_location.md`, then redeploy.
11. **How to Change Services:** Update `src/config/services.ts`, `backend/app/schemas.py`, `backend/app/routes/public.py`, and `backend/data/kb/02_agricultural_services.md`, then test and redeploy.
12. **How to Update Environment Variables:**
    - Backend secrets (`ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `DATABASE_URL`, `ALLOWED_ORIGINS`): **Render Dashboard -> Service -> Environment** (triggers clean restart).
    - Frontend API endpoint (`VITE_API_BASE_URL`): **Cloudflare Pages -> Settings -> Environment Variables** (triggers new static build).

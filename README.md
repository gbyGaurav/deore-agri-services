# देवरे ट्रॅक्टर व कृषी सेवा | Deore Tractor & Agricultural Services

Marathi-first bilingual agricultural services website, customer inquiry system, owner admin portal (`/admin`), and optional bilingual AI inquiry assistant for **Deore Tractor & Agricultural Services**.

> *Developed independently for Deore Tractor & Agricultural Services by Kaaryen.*

---

## Business Details

- **Business Name (Marathi):** देवरे ट्रॅक्टर व कृषी सेवा
- **Business Name (English):** Deore Tractor & Agricultural Services
- **Owner:** Bharat Yashwant Deore (भारत यशवंत देवरे)
- **Location:** Kupkheda, Baglan, Nashik, Maharashtra, India (कुपखेडा, बागलाण तालुका, नाशिक जिल्हा, महाराष्ट्र)
- **Services:**
  1. Rotor / Rotavator Work (`रोटर`)
  2. Tiller / Cultivator Work (`टिलर`)
  3. Bed Shaping (`बेड पाडणे`)
  4. Vakhar / Harrowing Work (`वखर`)
  5. Nagar / Ploughing Work (`नांगर`)
  6. Agricultural Trolley Services (`कृषी ट्रॉली सेवा`)
- **Pricing Policy:** No fixed rates are published online; customers contact the owner directly for service availability and quotations.

---

## Items Requiring Owner Verification Before Public Launch

1. **Phone & WhatsApp Number:** Confirm `+91 9850607813` is the active number for calls and WhatsApp.
2. **Operating Hours:** Confirm `6:00 AM to 9:00 PM (Monday to Sunday)` is accurate.
3. **Service Availability & Coverage:** Confirm nearby villages served within the 20 km radius of Kupkheda and seasonal availability.
4. **Real Photographs:** Optionally provide real photos of the tractor and implements to replace the representative SVG illustrations (`optionalImageUrl` in `src/config/services.ts`).
5. **Workflow Preference:** Confirm whether the owner wants inquiry requests only (current implementation) or calendar slot scheduling.
6. **AI Assistant Approval:** Confirm whether to keep the deterministic grounded assistant (`AI_ASSISTANT_ENABLED=false`, default) or enable Gemini (`AI_ASSISTANT_ENABLED=true` with `GEMINI_API_KEY`).
7. **WhatsApp Business API:** Confirm whether manual `wa.me` follow-up links (`WHATSAPP_PROVIDER=manual`, free default) are sufficient or if Meta Cloud API approval is desired.

---

## Architecture Overview

- **Frontend (`src/`, `public/`):** React 19, TypeScript, Vite, Tailwind CSS, Lucide React, and custom original agricultural SVG illustrations (`src/components/illustrations/AgriIllustrations.tsx`). Marathi (`mr`) is the default language with English (`en`) toggle.
- **Independent Backend (`backend/`):** Python 3.11 + FastAPI + SQLAlchemy (SQLite locally; Neon PostgreSQL in production via `DATABASE_URL`). Completely independent from any external codebase, with its own database, admin auth (PBKDF2-SHA256 + HMAC-SHA256 bearer tokens with DB-persisted logout revocation), rate limiting, and KB (`backend/data/kb/`).
- **Database Entities (`backend/app/db.py`):**
  - `admin_users` — salted PBKDF2 owner login credentials
  - `revoked_tokens` — SHA-256 hashes of logged-out admin tokens persisted across restarts
  - `customers` — normalized phone, name, village, WhatsApp consent timestamp
  - `service_inquiries` — reference code (`DT-XXXXX`), service, area/duration, preferred date, status (`new`, `contacted`, `pending_confirmation`, `scheduled`, `in_progress`, `completed`, `cancelled`), owner notes
  - `notification_logs` — consent-gated WhatsApp/email follow-up records
  - `conversation_messages` & `daily_usage` — assistant history and daily cap tracking

---

## Local Development Setup

### 1. Frontend
```powershell
npm install
copy .env.example .env.local   # optional; Vite proxies /api to 127.0.0.1:8000
npm run dev
```
Open `http://localhost:5173/` (and `http://localhost:5173/admin` for the Owner Admin Portal).

### 2. Independent Backend
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
copy .env.example .env
```
Edit `backend/.env` and set at minimum:
- `ADMIN_PASSWORD=<strong-owner-password>` (backend refuses to start if unset)
- `ADMIN_SESSION_SECRET=<random-secret-string>`

Start the backend:
```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

---

## Running Automated Tests & Quality Checks

### Frontend
```powershell
npm run lint
.\node_modules\.bin\tsc.cmd --noEmit -p tsconfig.app.json
npm run build
node --test tests/verify_frontend_config.mjs
```

### Backend
```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

---

## WhatsApp & AI Configuration Notes

- **WhatsApp (`WHATSAPP_PROVIDER=manual` by default):**
  - Website inquiry form saves the request to SQLite first so no lead is lost even if WhatsApp fails to open.
  - Offers a one-click `wa.me` follow-up link to the customer and owner.
  - Optional `WHATSAPP_PROVIDER=meta_cloud` requires an approved Meta Business account, WhatsApp Business Phone Number ID, bearer token, and Meta-approved templates, and may incur Meta per-conversation messaging charges. Automated messaging remains disabled unless credentials and customer consent are present.
- **Bilingual Inquiry Assistant (`AI_ASSISTANT_ENABLED=false` by default):**
  - Works out of the box with zero API keys using deterministic grounded retrieval over `backend/data/kb/*.md` (never invents prices or confirmed bookings).
  - Setting `AI_ASSISTANT_ENABLED=true` and `GEMINI_API_KEY=...` enables natural-language Gemini tool calling with prompt-injection guards and fallback to grounded responses if unavailable.

---

## Zero-Cost Deployment & Client Handover (₹0 / Month)

Full step-by-step instructions for Neon Free PostgreSQL, Render Free (Docker FastAPI), Cloudflare Pages Free, manual backups/restores, free-tier limitations, security checklist, and the 12-item owner handover guide are documented in:

- [docs/DEPLOYMENT_AND_HANDOVER.md](docs/DEPLOYMENT_AND_HANDOVER.md)

### Summary of Free-Tier Architecture
1. **Frontend (Cloudflare Pages Free):**
   - Build command: `npm run build` | Output directory: `dist`
   - Set `VITE_API_BASE_URL` in Cloudflare Pages Environment Variables to your deployed Render HTTPS URL.
   - No `404.html` is included in `public/` or `dist/` so Cloudflare Pages automatically handles `/admin` SPA routing.
2. **Backend (Render Free Docker Web Service):**
   - Blueprint defined in `backend/render.yaml` (`plan: free`, `ENVIRONMENT=production`, `WHATSAPP_PROVIDER=manual`, `AI_ASSISTANT_ENABLED=false`).
   - Required Render environment variables: `DATABASE_URL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `ALLOWED_ORIGINS`.
   - **Cold Starts & Ephemeral Disk:** Render Free spins down after 15 minutes of inactivity (~50–60s first-request delay) and discards local disk files on restart. Production data **must** use Neon Free PostgreSQL via `DATABASE_URL`.
3. **Database (Neon Free PostgreSQL):**
   - Preserves SQLite locally (`DATABASE_URL=sqlite:///./data/deore_tractor.db`) and uses `postgresql+psycopg://...` with `sslmode=require` in production.
   - Free plans do not guarantee automated backups. Run `backend/scripts/db_backup.py export` (and/or admin CSV exports) regularly and store backups outside the repository.

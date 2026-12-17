# देवरे ट्रॅक्टर व कृषी सेवा | Deore Tractor & Agricultural Services

Marathi-first bilingual agricultural services website, customer inquiry system, owner admin portal (`/admin`), and optional bilingual AI inquiry assistant for **Deore Tractor & Agricultural Services**.

> *Developed independently for Deore Tractor & Agricultural Services by Kaaryen.*

---

## Business Details

- **Business Name (Marathi):** देवरे ट्रॅक्टर व कृषी सेवा
- **Business Name (English):** Deore Tractor & Agricultural Services
- **Owner:** Bharat Yashwant Deore (भारत यशवंत देवरे)
- **Location:** Khupkheda, Baglan, Nashik, Maharashtra, India (खुपखेडा, बागलाण तालुका, नाशिक जिल्हा, महाराष्ट्र)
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
3. **Service Availability & Coverage:** Confirm nearby villages served around Khupkheda and seasonal availability.
4. **Real Photographs:** Optionally provide real photos of the tractor and implements to replace the representative SVG illustrations (`optionalImageUrl` in `src/config/services.ts`).
5. **Workflow Preference:** Confirm whether the owner wants inquiry requests only (current implementation) or calendar slot scheduling.
6. **AI Assistant Approval:** Confirm whether to keep the deterministic grounded assistant (`AI_ASSISTANT_ENABLED=false`, default) or enable Gemini (`AI_ASSISTANT_ENABLED=true` with `GEMINI_API_KEY`).
7. **WhatsApp Business API:** Confirm whether manual `wa.me` follow-up links (`WHATSAPP_PROVIDER=manual`, free default) are sufficient or if Meta Cloud API approval is desired.

---

## Architecture Overview

- **Frontend (`src/`, `public/`):** React 19, TypeScript, Vite, Tailwind CSS, Lucide React, and custom original agricultural SVG illustrations (`src/components/illustrations/AgriIllustrations.tsx`). Marathi (`mr`) is the default language with English (`en`) toggle.
- **Independent Backend (`backend/`):** Python 3.11 + FastAPI + SQLAlchemy (SQLite initially). Completely independent from any external codebase, with its own database (`backend/data/deore_tractor.db`), admin auth (PBKDF2-SHA256 + HMAC-SHA256 bearer tokens), rate limiting, and KB (`backend/data/kb/`).
- **Database Entities (`backend/app/db.py`):**
  - `admin_users` — salted PBKDF2 owner login credentials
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

## Free-Tier Deployment Preparation & Limitations

1. **Frontend (Vercel / Netlify):**
   - Build command: `npm run build` | Output directory: `dist`
   - Set environment variable `VITE_API_BASE_URL` to your deployed FastAPI backend URL (HTTPS).
   - Update `public/robots.txt` and `public/sitemap.xml` once a final production domain is confirmed.
2. **Backend (Render / Docker):**
   - `backend/Dockerfile` and `backend/render.yaml` are provided (`autoDeploy: false`).
   - Set `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, and `ALLOWED_ORIGINS` (your Vercel/Netlify HTTPS origin) in the host's environment dashboard.
   - **Important Free-Tier Storage & Sleep Limitation:** Free web services (e.g., Render free tier) sleep after inactivity (causing cold-start latency) and use **ephemeral filesystems** that wipe local SQLite files on restart/redeploy. For real production customer inquiries, either attach a persistent disk/volume or configure `DATABASE_URL` to an external managed PostgreSQL database (free tier such as Neon/Supabase) before going live, and export CSV backups regularly from `/admin`.

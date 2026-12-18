# Deore Tractor & Agricultural Services (देवरे ट्रॅक्टर व कृषी सेवा)

A Marathi-first bilingual business website and customer inquiry system for **Deore Tractor & Agricultural Services**, based in Kupkheda, Baglan, Nashik, Maharashtra.

Built by Kaaryen as its first client project.

---

## Website Screenshots

### Desktop Experience

![Homepage - Desktop](./docs/screenshots/homepage-desktop.png)

| Services Section | Service Rates & Trolley Pricing |
|---|---|
| ![Services Section - Desktop](./docs/screenshots/services-desktop.png) | ![Pricing Section - Desktop](./docs/screenshots/pricing-desktop.png) |
| **Inquiry Form & Service Area** | **Marathi / English / Hinglish Inquiry Assistant** |
| ![Contact & Inquiry Form - Desktop](./docs/screenshots/contact-desktop.png) | ![Bilingual Inquiry Assistant - Desktop](./docs/screenshots/assistant-desktop.png) |

### Mobile Experience

| Homepage (Mobile) | Services (Mobile) | Rates & Pricing (Mobile) |
|---|---|---|
| ![Homepage - Mobile](./docs/screenshots/homepage-mobile.png) | ![Services Section - Mobile](./docs/screenshots/services-mobile.png) | ![Pricing Section - Mobile](./docs/screenshots/pricing-mobile.png) |

---

## About the Business

- **Business Name:** Deore Tractor & Agricultural Services (`देवरे ट्रॅक्टर व कृषी सेवा`)
- **Owner:** Bharat Yashwant Deore (`भारत यशवंत देवरे`)
- **Location:** Kupkheda, Baglan Taluka, Nashik District, Maharashtra, India
- **Service Area:** Agricultural field services are available within a **20 km radius of Kupkheda village**

*(Note: Phone number `+91 9850607813` and daily hours `6:00 AM – 9:00 PM` are pre-configured for owner confirmation prior to final public launch.)*

---

## Website Features

- **Marathi-First Bilingual Interface:** Loads in Marathi (`mr`) by default with an instant switch to English (`en`).
- **Categorized Service Catalog & Video Preview:** Filterable service cards (`Field Prep`, `Cultivation`, `Transport`), expandable details, and an on-demand modal player for the client's Rotavator field video.
- **Direct Call & WhatsApp Inquiry Workflow:** Clicking any service or contract pricing option scrolls to the contact form and prefills the inquiry. Submitting opens WhatsApp with a formatted summary and saves the inquiry to the backend database when running.
- **Bilingual Inquiry Assistant:** Supports Marathi, English, and Hinglish questions using verified business data (`AI_ASSISTANT_ENABLED=false` offline fallback by default, with optional Gemini API configuration).
- **Owner Admin Dashboard (`/admin`):** Password-protected portal for reviewing inquiries, searching and filtering leads, updating statuses, viewing customer history, logging manual WhatsApp follow-ups, and exporting records as CSV.
- **Technical SEO:** Bilingual metadata, `robots.txt`, single-URL `sitemap.xml`, configurable production `VITE_SITE_URL` canonical tags, and Schema.org `LocalBusiness` JSON-LD.

---

## Services and Pricing

All rates listed on the website are **negotiable** and final schedules are confirmed directly with the owner.

### Field Services

| Service | Marathi Name | Rate (Negotiable) |
|---|---|---|
| **Rotor / Rotavator Work** | रोटर | `₹1,200 / hour` |
| **Tiller / Cultivator Work** | टिलर | `₹1,800 / acre` |
| **Bed Shaping** | बेड पाडणे | `₹1,500 / acre` |
| **Vakhar / Harrowing Work** | वखर | `₹1,500 / acre` |
| **Nagar / Ploughing Work** | नांगरणी | `₹1,800 / acre` |

### Agricultural Trolley Transport (`कृषी ट्रॉली सेवा`)

| Distance | Rate (Negotiable) |
|---|---|
| Below 5 km | Contact owner for pricing |
| 5–7 km | `₹1,000` |
| 8–19 km | `₹2,000` |
| 20–30 km (Transport only) | `₹2,500` |
| Above 30 km | Contact owner for pricing |

### Contract-Based Pricing (`ठेका पद्धत / उक्त`)

For full-farm work under a single agreed amount instead of hourly or per-acre rates, customers can select **Contract-Based Pricing (`ठेका पद्धत / उक्त`)** to prefill a contract inquiry.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 3, Lucide React
- **Backend:** Python 3.11+, FastAPI, Uvicorn, SQLAlchemy, Pydantic Settings
- **Database:** SQLite for local development; PostgreSQL (`psycopg`) support for production
- **Tooling & Checks:** Oxlint, TypeScript (`tsc`), Node test runner (`tests/verify_frontend_config.mjs`), Pytest, FFmpeg (`libwebp` image conversion)

---

## Local Setup and Installation

### Prerequisites

- Node.js (with `npm`)
- Python 3.11+

### 1. Start the Frontend

```powershell
npm install
copy .env.example .env.local
npm run dev
```

Leave `VITE_API_BASE_URL` empty in `.env.local` for local work—`vite.config.ts` proxies `/api` requests to `http://127.0.0.1:8000`.

- Website: `http://localhost:5173/`
- Owner Admin Portal: `http://localhost:5173/admin`

### 2. Start the Backend (Required for Saving Inquiries & `/admin`)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
copy .env.example .env
```

Set local values for `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` inside `backend/.env`, then start the API server from `backend/`:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### 3. Run Checks and Tests

From the project root:

```powershell
npm run lint
.\node_modules\.bin\tsc.cmd --noEmit -p tsconfig.app.json
npm run build
node --test tests/verify_frontend_config.mjs
```

From `backend/`:

```powershell
.\.venv\Scripts\python.exe -m pytest -v
```

For production deployment steps on zero-cost tiers (Cloudflare Pages, Render Free, Neon PostgreSQL), see [docs/DEPLOYMENT_AND_HANDOVER.md](docs/DEPLOYMENT_AND_HANDOVER.md).

---

## Project Structure

```text
.
├── backend/                # Independent FastAPI backend, SQLite/PostgreSQL models, KB, and pytest suite
├── docs/                   # Deployment handover guide and image license records
├── public/                 # Static assets, optimized WebP images, robots.txt, and sitemap.xml
├── src/
│   ├── components/         # Page sections, Inquiry Assistant widget, and Admin Dashboard UI
│   ├── config/             # Services, pricing bands, business info, translations, and API client
│   └── context/            # Marathi/English language state
└── tests/                  # Frontend SEO and configuration tests
```

---

## A Milestone for Kaaryen

This project is Kaaryen's first real client project and an important step in building practical digital solutions for businesses. Working with a real service provider in agriculture shaped a straightforward website focused on clear Marathi communication, transparent pricing, genuine equipment visuals, and reliable inquiry handling.

---

## Image Credits and Licenses

Full optimization logs and attribution details are maintained in [docs/IMAGE_CREDITS_AND_LICENSES.md](docs/IMAGE_CREDITS_AND_LICENSES.md).

### Client-Supplied Media

- **Rotavator Demonstration Video & Thumbnail (`public/images/services/rotavator-demo.webp`):** Provided by Bharat Yashwant Deore ([Google Drive video](https://drive.google.com/file/d/1R_eJGXrrZgPooK4XpxRfnNFixebEmdU7/view?usp=sharing)).
- **Nagar Implement (`public/images/services/nagar-client.webp`):** Provided by Deore Tractor & Agricultural Services.
- **Agricultural Trolley (`public/images/services/trolley-client.webp`):** Provided by Deore Tractor & Agricultural Services.

### Reusable Photographs (Wikimedia Commons)

- **Hero Ploughing (`public/images/hero/maharashtra-tractor-ploughing.webp`):** [`File:Tractor ploughing field 3.jpg`](https://commons.wikimedia.org/wiki/File:Tractor_ploughing_field_3.jpg) by `abhiriksh` — [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0).
- **About Tillage (`public/images/about/indian-tractor-field.webp`):** [`File:FarmingPichini.jpg`](https://commons.wikimedia.org/wiki/File:FarmingPichini.jpg) by `Tmuralipkt` — [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0).
- **Tiller / Cultivator (`public/images/services/tiller-cultivator.webp`):** [`File:Tractor and cultivator at Gabellí Petit, Campanet, Mallorca.jpg`](https://commons.wikimedia.org/wiki/File:Tractor_and_cultivator_at_Gabell%C3%AD_Petit,_Campanet,_Mallorca.jpg) by Steffen Mokosch — [CC0 1.0 Public Domain](http://creativecommons.org/publicdomain/zero/1.0/deed.en).
- **Bed Shaping (`public/images/services/bed-shaping.webp`):** [`File:Ridging potato rows on Denton Fen - geograph.org.uk - 1360786.jpg`](https://commons.wikimedia.org/wiki/File:Ridging_potato_rows_on_Denton_Fen_-_geograph.org.uk_-_1360786.jpg) by Michael Trolove — [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0).
- **Vakhar / Disc Harrow (`public/images/services/vakhar-disc-harrow.webp`):** [`File:Tractor with disc harrow - geograph.org.uk - 4666929.jpg`](https://commons.wikimedia.org/wiki/File:Tractor_with_disc_harrow_-_geograph.org.uk_-_4666929.jpg) by David P Howard — [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0).

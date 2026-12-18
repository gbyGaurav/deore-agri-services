# Image Credits, Licenses & Optimization Log

All visual assets used on the **Deore Tractor & Agricultural Services** website are stored locally inside `public/images/` (converted to WebP using FFmpeg `libwebp` so the site does not depend on external image hotlinks).

---

## 1. Client-Supplied Media

| Asset / Service | Local File | Source / Owner | Access & Notes | Optimization |
|---|---|---|---|---|
| **Rotavator Demonstration Video & Thumbnail** | `/images/services/rotavator-demo.webp` | Client's Google Drive demo video: `https://drive.google.com/file/d/1R_eJGXrrZgPooK4XpxRfnNFixebEmdU7/view?usp=sharing` | Verified publicly accessible (`HTTP 200`, `X-Frame-Options: None`, no sign-in required). Embedded only on-demand in modal (no autoplay) with external Google Drive fallback link. | Thumbnail `228,601` bytes (`.jpg`) → `84,086` bytes (`.webp`, `63.2%` saved). |
| **Nagar (`Nagar.webp`)** | Pending (`Nagar.webp` not yet present at `E:\Farming website\Nagar.webp`) | Client-supplied file path pending copy | Currently using verified Maharashtra hydraulic Nagar plough photograph below until client places `Nagar.webp`. | — |
| **Agricultural Trolley (`Trolley.webp`)** | Pending (`Trolley.webp` not yet present at `E:\Farming website\Trolley.webp`) | Client-supplied file path pending copy | Retaining existing `<AgriVisual serviceId="tractor-trolley" />` agricultural SVG illustration until client places `Trolley.webp`. | — |

---

## 2. Legally Reusable Internet Photographs (Wikimedia Commons)

All downloaded locally and converted to WebP under `public/images/`:

| Website Slot | Local File | Wikimedia Commons Source | Author / Credit | License | Optimization |
|---|---|---|---|---|---|
| **Hero Background (Indian Ploughing)** | `/images/hero/maharashtra-tractor-ploughing.webp` | [`File:Tractor ploughing field 3.jpg`](https://commons.wikimedia.org/wiki/File:Tractor_ploughing_field_3.jpg) (Chinawal, Maharashtra, India) | `abhiriksh` | CC BY-SA 3.0 (`https://creativecommons.org/licenses/by-sa/3.0`) | `322,986` → `256,646` bytes (`20.5%` saved) |
| **About Section (Indian Tillage)** | `/images/about/indian-tractor-field.webp` | [`File:FarmingPichini.jpg`](https://commons.wikimedia.org/wiki/File:FarmingPichini.jpg) (India) | `Tmuralipkt` | CC BY-SA 4.0 (`https://creativecommons.org/licenses/by-sa/4.0`) | `256,331` → `189,480` bytes (`26.1%` saved) |
| **Tiller / Cultivator Service** | `/images/services/tiller-cultivator.webp` | [`File:Tractor and cultivator at Gabellí Petit, Campanet, Mallorca.jpg`](https://commons.wikimedia.org/wiki/File:Tractor_and_cultivator_at_Gabell%C3%AD_Petit,_Campanet,_Mallorca.jpg) | Steffen Mokosch | CC0 1.0 Public Domain (`http://creativecommons.org/publicdomain/zero/1.0/deed.en`) | `275,295` → `175,644` bytes (`36.2%` saved) |
| **Bed Shaping Service** | `/images/services/bed-shaping.webp` | [`File:Ridging potato rows on Denton Fen - geograph.org.uk - 1360786.jpg`](https://commons.wikimedia.org/wiki/File:Ridging_potato_rows_on_Denton_Fen_-_geograph.org.uk_-_1360786.jpg) | Michael Trolove | CC BY-SA 2.0 (`https://creativecommons.org/licenses/by-sa/2.0`) | `115,109` → `85,458` bytes (`25.8%` saved) |
| **Vakhar / Disc Harrow Service** | `/images/services/vakhar-disc-harrow.webp` | [`File:Tractor with disc harrow - geograph.org.uk - 4666929.jpg`](https://commons.wikimedia.org/wiki/File:Tractor_with_disc_harrow_-_geograph.org.uk_-_4666929.jpg) | David P Howard | CC BY-SA 2.0 (`https://creativecommons.org/licenses/by-sa/2.0`) | `353,734` → `244,040` bytes (`31.0%` saved) |
| **Nagar / Nangarni Ploughing Service** | `/images/services/ploughing-nangarani.webp` | [`File:Tractor ploughing field 2.jpg`](https://commons.wikimedia.org/wiki/File:Tractor_ploughing_field_2.jpg) (Chinawal, Maharashtra, India) | `abhiriksh` | CC BY-SA 3.0 (`https://creativecommons.org/licenses/by-sa/3.0`) | `343,831` → `234,654` bytes (`31.8%` saved) |

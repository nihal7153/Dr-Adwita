# Belly Balance — Redesign Demo & Google Sheets Booking Website

A modern, warm, editorial website built for **Belly Balance — Dr. Adwita Joshi (PT)** (Women's Health, Prenatal & Postnatal Physiotherapy, Wakad, Pune & Online). No build tools or paid servers required.

## What's Included
- **`index.html`** — Complete homepage with:
  - Sticky frosted header + mobile drawer
  - Editorial hero with Pune & Online positioning and real-time booking badge
  - Trust strip & local SEO schema (`MedicalClinic` JSON-LD)
  - Interactive **Who We Help** stage selector (*Expecting*, *Postpartum*, *Pelvic Floor*, *Couple's Garbhasanskar*)
  - 6 specialized **Program Cards** deep-linking straight to the booking page (`?service=...`)
  - **Meet Dr. Adwita Joshi** section, 3-step Care Journey, Bento highlights, FAQ accordion, and floating WhatsApp CTA
- **`book.html`** — Dedicated **Appointment Booking Page** with:
  - Pre-selectable program cards & **In-Clinic / Online Video** toggle
  - 14-day quick date strip + calendar input (automatically blocks Sundays & past dates)
  - Real-time available time slots grouped by Morning / Afternoon / Evening
  - Live **double-booking prevention** synced with Google Sheets (falls back to browser `localStorage` in Demo Mode)
  - Sticky live Appointment Summary sidebar
  - Instant confirmation screen with unique Booking Ref ID, **Add to Google Calendar** link, and pre-filled **WhatsApp confirmation** message
- **`js/config.js`** — Single central file for brand info, contact numbers, address, timings, services, time slots, and `googleScriptUrl`
- **`google-apps-script/Code.gs`** — Ready-to-deploy Google Sheets backend with one-click sheet setup, status dropdowns, formula-injection protection, race-condition locking (`LockService`), and optional patient/doctor email alerts
- **`GOOGLE_SHEETS_SETUP.md`** — Step-by-step 5-minute guide to connect the booking page to Google Sheets
- **`assets/images/`** — Four cohesive editorial wellness photographs

## Quick Preview
Double-click `index.html` (or serve the folder with any static server like VS Code Live Server). Open `book.html` to test the complete booking flow immediately in Demo Mode.

## Pre-Launch Checklist (Verify Before Going Live)
1. **Confirm primary phone number:** Public listings show both `+91 77579 65397` and `+91 96676 00149`. Update `phoneDisplay`, `phoneHref`, and `whatsappNumber` in [`js/config.js`](js/config.js) if needed.
2. **Verify clinic address & Google Maps link** in [`js/config.js`](js/config.js).
3. **Add Dr. Adwita's real portrait & clinic photos** (replace images inside `assets/images/` when ready).
4. **Add authentic patient testimonials** (intentionally omitted rather than fabricating placeholder reviews).
5. **Confirm session durations & consultation fees** inside `services` in [`js/config.js`](js/config.js).
6. **Connect Google Sheets** using [`GOOGLE_SHEETS_SETUP.md`](GOOGLE_SHEETS_SETUP.md).
7. **Publish free** on Netlify Drop, Vercel, Cloudflare Pages, or GitHub Pages and point the `bellybalance.in` domain to it.

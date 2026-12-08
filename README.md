# DermaCare — AI Skin Scan & Dermatologist Consultations (MVP)

A quick web-app MVP matching your mockup flow: **Scan → Ingredients → Progress → Appointments → Video Consultation**.

## Stack

- **Client:** React + Vite + TypeScript + Tailwind CSS v4, React Router, Recharts, Lucide icons
- **Server:** Node.js + Express + SQLite (`better-sqlite3`)
- **Face/skin analysis:** Google Gemini Vision (`gemini-2.0-flash`) when `GEMINI_API_KEY` is set on the server; otherwise a built-in deterministic **mock analyzer** so the demo always works with zero setup / no API costs.
- **Video consultation:** [Jitsi Meet](https://github.com/jitsi/jitsi-meet) embedded via the Jitsi Meet External API, using the free public `meet.jit.si` server (no self-hosting needed for the demo).

## Project layout

```
server/   Express API + SQLite (doctors, appointments, scans)
client/   React app (Scan, Ingredients, Progress, Appointments, Consultation, Profile)
```

## Running locally

### 1. Backend

```bash
cd server
npm install
cp .env.example .env   # optionally add GEMINI_API_KEY for real AI vision analysis
npm run dev            # http://localhost:4000
```

### 2. Frontend

```bash
cd client
npm install
npm run dev             # http://localhost:5173 (proxies /api to the backend)
```

Open http://localhost:5173 in your browser. On first load the browser will ask for camera access for the **Scan** tab (you can also "Choose from Library" to upload a photo instead).

## Feature walkthrough (matches the mockup)

1. **Scan** — capture/upload a face photo → sent to the backend `/api/scans/analyze` → skin type, score, concerns (Acne, Redness, Dark Spots, Wrinkles, Pigmentation, Dryness) and suggestions are shown.
2. **Ingredients** — browse recommended ingredients by concern; results from your latest scan are highlighted under "Recommended for You".
3. **Progress** — scan history stats (scans completed, skin score, active concerns, streak) and a trend chart.
4. **Appointments** — pick a dermatologist and time slot, book instantly (seeded with 3 demo doctors), then **Join Video Call** to launch a live Jitsi Meet room per appointment.
5. **Profile** — placeholder account/settings screen.

## Notes for tomorrow's demo

- No external accounts/API keys are required — everything works out of the box with the mock analyzer and public Jitsi server.
- To show *real* AI vision analysis, add a `GEMINI_API_KEY` to `server/.env` (get one free at [Google AI Studio](https://aistudio.google.com/apikey)) and restart the server; it automatically switches from mock to live Gemini analysis per request, with a safe fallback to mock if the API call fails.
- Data persists in `server/data/app.db` (SQLite) across restarts.
- This is an MVP for demo purposes only — skin analysis is not a medical diagnosis.

## Next steps (post-MVP)

- Doctor-side dashboard (view bookings, patient scan history before a call)
- Auth (patient/doctor login)
- Push/email reminders for appointments
- Self-hosted Jitsi (Docker) for branding/privacy control instead of the public server
- Persist captured scan photos (object storage) for before/after comparison

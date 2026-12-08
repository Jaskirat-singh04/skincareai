# DermaCare — AI Skin Scan & Dermatologist Consultations (MVP)

A quick web-app MVP matching your mockup flow: **Scan → Ingredients → Progress → Appointments → Video Consultation**.

## Stack

- **Client:** React + Vite + TypeScript + Tailwind CSS v4, React Router, Recharts, Lucide icons
- **Server:** Node.js + Express + SQLite (`better-sqlite3`)
- **Auth:** Patient/doctor registration & login with JWT (`jsonwebtoken`) + hashed passwords (`bcryptjs`)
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
cp .env.example .env   # optionally add GEMINI_API_KEY / JWT_SECRET
npm run dev            # http://localhost:4000
```

On first run, 3 demo **doctor** accounts are auto-seeded so you can test the video
call flow immediately without registering a doctor yourself:

| Email | Password |
|---|---|
| dr.mehta@dermacare.demo | doctor123 |
| dr.shah@dermacare.demo | doctor123 |
| dr.rao@dermacare.demo | doctor123 |

### 2. Frontend

```bash
cd client
npm install
npm run dev             # http://localhost:5173 (proxies /api to the backend)
```

Open http://localhost:5173 in your browser. On first load the browser will ask for camera access for the **Scan** tab (you can also "Choose from Library" to upload a photo instead).

## Feature walkthrough (matches the mockup)

0. **Register / Login** — patients and doctors each create an account (or log in with a seeded doctor account above). Every route except `/login` and `/register` requires a logged-in session (JWT stored in `localStorage`).
1. **Scan** — capture/upload a face photo → sent to the backend `/api/scans/analyze` → skin type, score, concerns (Acne, Redness, Dark Spots, Wrinkles, Pigmentation, Dryness) and suggestions are shown. Scans are saved against your account.
2. **Ingredients** — browse recommended ingredients by concern; results from your latest scan are highlighted under "Recommended for You".
3. **Progress** — your own scan history stats (scans completed, skin score, active concerns, streak) and a trend chart.
4. **Appointments** — *patients* pick a dermatologist and time slot and book instantly; *doctors* see the list of patients who booked with them. Either side can **Join Video Call** to launch a live Jitsi Meet room for that appointment.
5. **Profile** — shows your logged-in account (name, email, role) and a logout button.

### Testing the video call flow end-to-end

1. Log in as one of the seeded doctor accounts (e.g. `dr.mehta@dermacare.demo` / `doctor123`) in one browser (or an incognito window).
2. In a **different browser or incognito window** (important: `localStorage` — and therefore your session — is shared between regular tabs of the same browser), register a new **patient** account and book an appointment with that same doctor.
3. Both the patient and the doctor will see the appointment in their **Appointments** tab — each can click **Join Video Call** to land in the same Jitsi room (`dermacare-<id>`) and test two-way audio/video.

## Notes for tomorrow's demo

- No external accounts/API keys are required — everything works out of the box with the mock analyzer, seeded doctor logins, and the public Jitsi server.
- To show *real* AI vision analysis, add a `GEMINI_API_KEY` to `server/.env` (get one free at [Google AI Studio](https://aistudio.google.com/apikey)) and restart the server; it automatically switches from mock to live Gemini analysis per request, with a safe fallback to mock if the API call fails.
- Set a real `JWT_SECRET` in `server/.env` for anything beyond local demo use (a dev-only default is used otherwise, with a console warning).
- Data persists in `server/data/app.db` (SQLite) across restarts.
- This is an MVP for demo purposes only — skin analysis is not a medical diagnosis.

## Next steps (post-MVP)

- Doctor-side dashboard enhancements (patient scan history visible before a call)
- Password reset / email verification
- Push/email reminders for appointments
- Self-hosted Jitsi (Docker) for branding/privacy control instead of the public server
- Persist captured scan photos (object storage) for before/after comparison

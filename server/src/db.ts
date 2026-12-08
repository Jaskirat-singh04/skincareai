import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "..", "data", "app.db");

export const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('patient', 'doctor')),
  specialty TEXT,
  bio TEXT,
  avatar_color TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  patient_id TEXT NOT NULL,
  doctor_id TEXT NOT NULL,
  slot_time TEXT NOT NULL,
  reason TEXT,
  room_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed',
  created_at TEXT NOT NULL,
  FOREIGN KEY (patient_id) REFERENCES users(id),
  FOREIGN KEY (doctor_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS scans (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  skin_type TEXT NOT NULL,
  score INTEGER NOT NULL,
  concerns TEXT NOT NULL,
  suggestions TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'mock',
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
`);

// Seed demo doctor accounts (only once) so reviewers can log in as a doctor
// immediately without registering one by hand. Credentials are intentionally
// simple and documented in server/.env.example — this is a demo app only.
const DEMO_DOCTOR_PASSWORD = "doctor123";

const doctorCount = db
  .prepare("SELECT COUNT(*) as c FROM users WHERE role = 'doctor'")
  .get() as { c: number };

if (doctorCount.c === 0) {
  const insert = db.prepare(
    `INSERT INTO users (id, name, email, password_hash, role, specialty, bio, avatar_color, created_at)
     VALUES (?, ?, ?, ?, 'doctor', ?, ?, ?, ?)`
  );
  const passwordHash = bcrypt.hashSync(DEMO_DOCTOR_PASSWORD, 10);
  const now = new Date().toISOString();

  insert.run(
    randomUUID(),
    "Dr. Aanya Mehta",
    "dr.mehta@dermacare.demo",
    passwordHash,
    "Cosmetic Dermatologist",
    "12+ years treating acne, pigmentation & anti-aging concerns.",
    "#f43f5e",
    now
  );
  insert.run(
    randomUUID(),
    "Dr. Rohan Shah",
    "dr.shah@dermacare.demo",
    passwordHash,
    "Clinical Dermatologist",
    "Specializes in eczema, psoriasis and sensitive skin care.",
    "#6366f1",
    now
  );
  insert.run(
    randomUUID(),
    "Dr. Priya Rao",
    "dr.rao@dermacare.demo",
    passwordHash,
    "Skin & Hair Specialist",
    "Focus on acne scarring, dark spots and hair loss.",
    "#10b981",
    now
  );

  console.log(
    `Seeded 3 demo doctor accounts (password: "${DEMO_DOCTOR_PASSWORD}"): ` +
      "dr.mehta@dermacare.demo, dr.shah@dermacare.demo, dr.rao@dermacare.demo"
  );
}

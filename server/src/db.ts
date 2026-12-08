import Database from "better-sqlite3";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "..", "data", "app.db");

export const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS doctors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  specialty TEXT NOT NULL,
  bio TEXT NOT NULL,
  avatar_color TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  patient_name TEXT NOT NULL,
  patient_email TEXT NOT NULL,
  doctor_id TEXT NOT NULL,
  slot_time TEXT NOT NULL,
  reason TEXT,
  room_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed',
  created_at TEXT NOT NULL,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id)
);

CREATE TABLE IF NOT EXISTS scans (
  id TEXT PRIMARY KEY,
  patient_name TEXT NOT NULL DEFAULT 'You',
  skin_type TEXT NOT NULL,
  score INTEGER NOT NULL,
  concerns TEXT NOT NULL,
  suggestions TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'mock',
  created_at TEXT NOT NULL
);
`);

const doctorCount = db.prepare("SELECT COUNT(*) as c FROM doctors").get() as { c: number };
if (doctorCount.c === 0) {
  const insert = db.prepare(
    "INSERT INTO doctors (id, name, specialty, bio, avatar_color) VALUES (?, ?, ?, ?, ?)"
  );
  insert.run(
    "dr-mehta",
    "Dr. Aanya Mehta",
    "Cosmetic Dermatologist",
    "12+ years treating acne, pigmentation & anti-aging concerns.",
    "#f43f5e"
  );
  insert.run(
    "dr-shah",
    "Dr. Rohan Shah",
    "Clinical Dermatologist",
    "Specializes in eczema, psoriasis and sensitive skin care.",
    "#6366f1"
  );
  insert.run(
    "dr-rao",
    "Dr. Priya Rao",
    "Skin & Hair Specialist",
    "Focus on acne scarring, dark spots and hair loss.",
    "#10b981"
  );
}

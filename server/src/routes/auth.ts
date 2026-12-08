import { Router } from "express";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { db } from "../db.js";
import { requireAuth, signToken, type AuthUser } from "../auth.js";

export const authRouter = Router();

const AVATAR_COLORS = ["#f43f5e", "#6366f1", "#10b981", "#f59e0b", "#0ea5e9", "#a855f7"];

function pickAvatarColor() {
  return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: "patient" | "doctor";
  specialty: string | null;
  bio: string | null;
  avatar_color: string;
}

function toAuthUser(row: UserRow): AuthUser {
  return { id: row.id, name: row.name, email: row.email, role: row.role };
}

function toPublicUser(row: UserRow) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    specialty: row.specialty,
    bio: row.bio,
    avatarColor: row.avatar_color,
  };
}

authRouter.post("/register", (req, res) => {
  const { name, email, password, role, specialty, bio } = req.body ?? {};

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: "name, email, password and role are required" });
  }
  if (role !== "patient" && role !== "doctor") {
    return res.status(400).json({ error: "role must be 'patient' or 'doctor'" });
  }
  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email.toLowerCase());
  if (existing) return res.status(409).json({ error: "An account with this email already exists" });

  const id = randomUUID();
  const passwordHash = bcrypt.hashSync(password, 10);
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO users (id, name, email, password_hash, role, specialty, bio, avatar_color, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    name,
    email.toLowerCase(),
    passwordHash,
    role,
    role === "doctor" ? specialty ?? "General Dermatologist" : null,
    role === "doctor" ? bio ?? "" : null,
    pickAvatarColor(),
    now
  );

  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as UserRow;
  const token = signToken(toAuthUser(row));
  res.status(201).json({ token, user: toPublicUser(row) });
});

authRouter.post("/login", (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({ error: "email and password are required" });
  }

  const row = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(String(email).toLowerCase()) as UserRow | undefined;

  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = signToken(toAuthUser(row));
  res.json({ token, user: toPublicUser(row) });
});

authRouter.get("/me", requireAuth, (req, res) => {
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user!.id) as
    | UserRow
    | undefined;
  if (!row) return res.status(404).json({ error: "User not found" });
  res.json({ user: toPublicUser(row) });
});

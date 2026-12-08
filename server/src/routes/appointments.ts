import { Router } from "express";
import { randomUUID } from "node:crypto";
import { db } from "../db.js";

export const appointmentsRouter = Router();

appointmentsRouter.get("/", (_req, res) => {
  const rows = db
    .prepare(
      `SELECT a.*, d.name as doctor_name, d.specialty as doctor_specialty, d.avatar_color
       FROM appointments a JOIN doctors d ON a.doctor_id = d.id
       ORDER BY a.slot_time ASC`
    )
    .all();
  res.json(rows);
});

appointmentsRouter.post("/", (req, res) => {
  const { patientName, patientEmail, doctorId, slotTime, reason } = req.body ?? {};

  if (!patientName || !patientEmail || !doctorId || !slotTime) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const doctor = db.prepare("SELECT * FROM doctors WHERE id = ?").get(doctorId);
  if (!doctor) return res.status(404).json({ error: "Doctor not found" });

  const id = randomUUID();
  const roomName = `dermacare-${id.slice(0, 8)}`;

  db.prepare(
    `INSERT INTO appointments
      (id, patient_name, patient_email, doctor_id, slot_time, reason, room_name, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)`
  ).run(
    id,
    patientName,
    patientEmail,
    doctorId,
    slotTime,
    reason ?? "",
    roomName,
    new Date().toISOString()
  );

  const created = db
    .prepare(
      `SELECT a.*, d.name as doctor_name, d.specialty as doctor_specialty, d.avatar_color
       FROM appointments a JOIN doctors d ON a.doctor_id = d.id WHERE a.id = ?`
    )
    .get(id);

  res.status(201).json(created);
});

appointmentsRouter.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM appointments WHERE id = ?").run(req.params.id);
  res.status(204).end();
});

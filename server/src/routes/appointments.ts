import { Router } from "express";
import { randomUUID } from "node:crypto";
import { db } from "../db.js";
import { requireAuth } from "../auth.js";

export const appointmentsRouter = Router();

const SELECT_WITH_JOIN = `
  SELECT
    a.*,
    p.name as patient_name, p.email as patient_email,
    d.name as doctor_name, d.specialty as doctor_specialty, d.avatar_color
  FROM appointments a
  JOIN users p ON a.patient_id = p.id
  JOIN users d ON a.doctor_id = d.id
`;

// Returns appointments where the logged-in user is either the patient or the doctor.
appointmentsRouter.get("/", requireAuth, (req, res) => {
  const rows = db
    .prepare(`${SELECT_WITH_JOIN} WHERE a.patient_id = ? OR a.doctor_id = ? ORDER BY a.slot_time ASC`)
    .all(req.user!.id, req.user!.id);
  res.json(rows);
});

appointmentsRouter.post("/", requireAuth, (req, res) => {
  if (req.user!.role !== "patient") {
    return res.status(403).json({ error: "Only patients can book appointments" });
  }

  const { doctorId, slotTime, reason } = req.body ?? {};
  if (!doctorId || !slotTime) {
    return res.status(400).json({ error: "doctorId and slotTime are required" });
  }

  const doctor = db
    .prepare("SELECT id FROM users WHERE id = ? AND role = 'doctor'")
    .get(doctorId);
  if (!doctor) return res.status(404).json({ error: "Doctor not found" });

  const id = randomUUID();
  const roomName = `dermacare-${id.slice(0, 8)}`;

  db.prepare(
    `INSERT INTO appointments
      (id, patient_id, doctor_id, slot_time, reason, room_name, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'confirmed', ?)`
  ).run(id, req.user!.id, doctorId, slotTime, reason ?? "", roomName, new Date().toISOString());

  const created = db.prepare(`${SELECT_WITH_JOIN} WHERE a.id = ?`).get(id);
  res.status(201).json(created);
});

appointmentsRouter.delete("/:id", requireAuth, (req, res) => {
  const appointment = db
    .prepare("SELECT * FROM appointments WHERE id = ?")
    .get(req.params.id) as { patient_id: string; doctor_id: string } | undefined;

  if (!appointment) return res.status(404).json({ error: "Appointment not found" });
  if (appointment.patient_id !== req.user!.id && appointment.doctor_id !== req.user!.id) {
    return res.status(403).json({ error: "Not your appointment" });
  }

  db.prepare("DELETE FROM appointments WHERE id = ?").run(req.params.id);
  res.status(204).end();
});

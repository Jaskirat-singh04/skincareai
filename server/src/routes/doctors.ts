import { Router } from "express";
import { db } from "../db.js";

export const doctorsRouter = Router();

doctorsRouter.get("/", (_req, res) => {
  const doctors = db
    .prepare(
      `SELECT id, name, specialty, bio, avatar_color
       FROM users WHERE role = 'doctor' ORDER BY name ASC`
    )
    .all();
  res.json(doctors);
});

import { Router } from "express";
import { db } from "../db.js";

export const doctorsRouter = Router();

doctorsRouter.get("/", (_req, res) => {
  const doctors = db.prepare("SELECT * FROM doctors").all();
  res.json(doctors);
});

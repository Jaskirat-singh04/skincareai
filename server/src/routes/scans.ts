import { Router } from "express";
import { randomUUID } from "node:crypto";
import { db } from "../db.js";
import { analyzeFace } from "../analyze.js";
import { requireAuth } from "../auth.js";

export const scansRouter = Router();

scansRouter.post("/analyze", requireAuth, async (req, res) => {
  const { imageDataUrl } = req.body ?? {};
  if (!imageDataUrl) return res.status(400).json({ error: "imageDataUrl is required" });

  try {
    const result = await analyzeFace(imageDataUrl);
    const id = randomUUID();
    const createdAt = new Date().toISOString();

    db.prepare(
      `INSERT INTO scans (id, user_id, skin_type, score, concerns, suggestions, source, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      req.user!.id,
      result.skinType,
      result.score,
      JSON.stringify(result.concerns),
      JSON.stringify(result.suggestions),
      result.source,
      createdAt
    );

    res.json({ id, createdAt, ...result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Analysis failed" });
  }
});

scansRouter.get("/", requireAuth, (req, res) => {
  const rows = db
    .prepare("SELECT * FROM scans WHERE user_id = ? ORDER BY created_at DESC")
    .all(req.user!.id) as Array<Record<string, unknown>>;

  const parsed = rows.map((r) => ({
    id: r.id,
    createdAt: r.created_at,
    skinType: r.skin_type,
    score: r.score,
    source: r.source,
    concerns: JSON.parse(r.concerns as string),
    suggestions: JSON.parse(r.suggestions as string),
  }));

  res.json(parsed);
});

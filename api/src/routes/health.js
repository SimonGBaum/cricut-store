// GET /api/health: a tiny route that proves the API is running.
// Mounted at /api/health in app.js.

import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  res.json({ ok: true });
});

export default router;

// Admin routes, mounted at /api/admin in app.js behind requireLogin and
// requireAdmin (#45), so only the shop owner reaches anything in here.
// Phase 6 fills it in: products (#47-#49) and orders (#51, #52).

import { Router } from "express";

const router = Router();

// GET /api/admin/ping: proves the guards work (#45). Answers only for
// admins. Removed once #47 adds the first real admin route.
router.get("/ping", (req, res) => {
  res.json({ ok: true });
});

export default router;

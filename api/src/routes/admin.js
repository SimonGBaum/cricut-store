// Admin routes, mounted at /api/admin in app.js behind requireLogin and
// requireAdmin (#45), so only the shop owner reaches anything in here.
// Phase 6 fills it in: products (#47-#49) and orders (#51, #52).

import { Router } from "express";
import { prisma } from "../db.js";
import { withPicture } from "../photoFiles.js";

const router = Router();

// GET /api/admin/products: every product, hidden ones too (#47), for her
// product list. Sorted by category, then name, so similar things sit
// together. Each gets the same picture fields the shop uses (withPicture).
router.get("/products", async (req, res) => {
  const products = await prisma.product.findMany({
    orderBy: [{ category: "asc" }, { name: "asc" }],
    include: { photo: true },
  });
  res.json(products.map(withPicture));
});

export default router;

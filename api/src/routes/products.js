// Product routes, mounted at /api/products in app.js.
// Uses db.js to read products (with their library photo) from the database.

import { Router } from "express";
import { prisma } from "../db.js";
import { withPicture } from "../photoFiles.js";

const router = Router();

// GET /api/products: every active (not hidden) product.
router.get("/", async (req, res) => {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { id: "asc" },
    // Bring each product's linked Photo row along (null when it has none).
    include: { photo: true },
  });
  res.json(products.map(withPicture));
});

// GET /api/products/:id: one active product, or a 404.
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: "Product not found" });
  }

  const product = await prisma.product.findUnique({
    where: { id },
    include: { photo: true },
  });
  if (!product || !product.isActive) {
    return res.status(404).json({ error: "Product not found" });
  }
  res.json(withPicture(product));
});

export default router;

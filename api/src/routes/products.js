// Product routes, mounted at /api/products in app.js.
// Uses db.js to read products (with their library photo) from the database.

import { Router } from "express";
import { prisma } from "../db.js";
import { photoUrls } from "../photoFiles.js";

const router = Router();

// Adds the picture fields the web pages use (#86), so they never have to
// choose between a library photo and the old placeholder:
//   thumbUrl / largeUrl: the linked photo's two sizes, or imageUrl for both
//     when the product has no photo or the photo is hidden (isActive false).
//   imageAlt: the photo's alt text, or the product name.
// The raw `photo` row isn't sent: the pages only need these three fields.
function withPicture(product) {
  const { photo, ...rest } = product;
  if (photo && photo.isActive) {
    return { ...rest, ...photoUrls(photo), imageAlt: photo.altText };
  }
  return {
    ...rest,
    thumbUrl: product.imageUrl,
    largeUrl: product.imageUrl,
    imageAlt: product.name,
  };
}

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

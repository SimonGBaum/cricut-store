// Photo routes, mounted at /api/photos in app.js (#85).
// The public gallery of past work. Uses db.js to read the Photo table and
// photoFiles.js to turn each photo's fileKey into image URLs.

import { Router } from "express";
import { prisma } from "../db.js";
import { photoUrls } from "../photoFiles.js";

const router = Router();

// GET /api/photos: every active photo, in gallery order (sortOrder, then
// oldest first). Only the fields the page needs are sent.
router.get("/", async (req, res) => {
  const photos = await prisma.photo.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
  res.json(
    photos.map((photo) => ({
      id: photo.id,
      title: photo.title,
      altText: photo.altText,
      category: photo.category,
      width: photo.width,
      height: photo.height,
      ...photoUrls(photo),
    })),
  );
});

export default router;

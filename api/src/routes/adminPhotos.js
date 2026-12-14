// The photo library's admin routes, mounted at /api/admin/photos in app.js
// behind requireLogin and requireAdmin. For now just the list (#48), which
// feeds the product form's photo picker. Uploading (#50) and editing the
// library (#87) will be added here.

import { Router } from "express";
import { prisma } from "../db.js";
import { photoUrls } from "../photoFiles.js";

const router = Router();

// GET /api/admin/photos: every photo, hidden ones too, in gallery order
// (sortOrder, then oldest first, the same as GET /api/photos).
router.get("/", async (req, res) => {
  const photos = await prisma.photo.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
  res.json(
    photos.map((photo) => ({
      id: photo.id,
      title: photo.title,
      altText: photo.altText,
      category: photo.category,
      isActive: photo.isActive,
      ...photoUrls(photo),
    })),
  );
});

export default router;

// The photo library's admin routes, mounted at /api/admin/photos in app.js
// behind requireLogin and requireAdmin. The list (#48) feeds the product
// form's photo picker, and uploading (#50) adds new photos. Editing the
// library (#87) will be added here.

import { rm } from "node:fs/promises";
import path from "node:path";
import { Router } from "express";
import multer from "multer";
import { prisma } from "../db.js";
import { processPhoto } from "../images.js";
import {
  DEFAULT_ALT_TEXT,
  PHOTOS_DIR,
  photoUrls,
  uniqueFileKey,
} from "../photoFiles.js";

const router = Router();

// Upload limits (#50). An iPhone photo is about 2-5 MB, so 30 MB leaves
// plenty of room. 20 at a time keeps one upload from running for minutes.
const MAX_FILE_MB = 30;
const MAX_FILES = 20;

// multer reads the uploaded files. memoryStorage keeps each one in memory
// as a Buffer (file.buffer) instead of saving it to a temp folder, because
// processPhoto only needs the bytes. The limits stop it reading a file
// that's too big. defParamCharset: "utf8" keeps names like "Café.jpg" right.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_MB * 1024 * 1024, files: MAX_FILES },
  defParamCharset: "utf8",
});

// Runs multer for the "photos" field and turns its errors (too big, too
// many) into a 400 with a plain message, instead of the 500 they'd be.
function receivePhotos(req, res, next) {
  upload.array("photos", MAX_FILES)(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      let message = "That upload didn't work. Please try again.";
      if (err.code === "LIMIT_FILE_SIZE") {
        message = `${err.filename} is bigger than ${MAX_FILE_MB} MB.`;
      } else if (err.code === "LIMIT_FILE_COUNT") {
        message = `Please upload at most ${MAX_FILES} photos at a time.`;
      }
      return res.status(400).json({ error: message });
    }
    // Anything else is a real problem: on to the error handler (a 500).
    next(err);
  });
}

// The fields the admin pages use for one photo. Shared by the list and the
// upload, so both answer in the same shape.
function toAdminPhoto(photo) {
  return {
    id: photo.id,
    title: photo.title,
    altText: photo.altText,
    category: photo.category,
    isActive: photo.isActive,
    ...photoUrls(photo),
  };
}

// GET /api/admin/photos: every photo, hidden ones too, in gallery order
// (sortOrder, then oldest first, the same as GET /api/photos).
router.get("/", async (req, res) => {
  const photos = await prisma.photo.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
  res.json(photos.map(toAdminPhoto));
});

// POST /api/admin/photos: add photos to the library (#50). The browser
// sends them as multipart/form-data in a field called "photos" (up to 20,
// 30 MB each; HEIC, JPEG, PNG or WebP). Each one goes through processPhoto,
// the same as the import script, into its own new folder, and gets a Photo
// row. It answers 201 with { added: [photos], failed: [{ name, error }] },
// so one bad file doesn't stop the rest. If none worked, it's a 400.
router.post("/", receivePhotos, async (req, res) => {
  // req.files is undefined when the request wasn't a file upload at all.
  const files = req.files ?? [];
  if (files.length === 0) {
    return res.status(400).json({ error: "Please choose a photo to upload." });
  }

  const added = [];
  const failed = [];
  // One at a time: each photo takes a few seconds and a lot of memory.
  for (const file of files) {
    const fileKey = uniqueFileKey(file.originalname);
    const folder = path.join(PHOTOS_DIR, fileKey);
    try {
      const { width, height } = await processPhoto(file.buffer, folder);
      const photo = await prisma.photo.create({
        data: {
          title: path.parse(file.originalname).name,
          altText: DEFAULT_ALT_TEXT,
          fileKey,
          width,
          height,
        },
      });
      added.push(toAdminPhoto(photo));
    } catch (err) {
      // The real reason goes to the server log; she gets a plain one.
      console.error(`Upload of ${file.originalname} failed:`, err);
      // Remove anything it wrote, so no folder is left without a Photo row.
      await rm(folder, { recursive: true, force: true });
      failed.push({
        name: file.originalname,
        error: "This isn't a HEIC, JPEG, PNG or WebP photo we can read.",
      });
    }
  }

  if (added.length === 0) {
    const names = failed.map((file) => file.name).join(", ");
    return res.status(400).json({
      error: `Couldn't add ${names}. Photos must be HEIC, JPEG, PNG or WebP.`,
      added,
      failed,
    });
  }
  res.status(201).json({ added, failed });
});

export default router;

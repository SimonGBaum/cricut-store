// The photo library's admin routes, mounted at /api/admin/photos in app.js
// behind requireLogin and requireAdmin. The list (#48) feeds the product
// form's photo picker, uploading (#50) adds new photos, and the photo
// library page (#87) labels, reorders, hides, replaces and deletes them.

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
import { cleanText, optionalText } from "../validation.js";

const router = Router();

// Upload limits (#50). An iPhone photo is about 2-5 MB, so 30 MB leaves
// plenty of room. 20 at a time keeps one upload from running for minutes.
const MAX_FILE_MB = 30;
const MAX_FILES = 20;

// Limits for a photo's labels (#87). The library page uses the same.
const MAX_TITLE_LENGTH = 80;
const MAX_ALT_TEXT_LENGTH = 250;
const MAX_CATEGORY_LENGTH = 40;
// sortOrder may be negative, so -1 moves a photo ahead of all the 0s.
const MAX_SORT_ORDER = 9999;

// What she's told about a file processPhoto can't read.
const NOT_A_PHOTO = "This isn't a HEIC, JPEG, PNG or WebP photo we can read.";

// Loads, with each photo, how many products use it as their picture
// (photo._count.products). The page shows it on each card.
const WITH_PRODUCT_COUNT = { _count: { select: { products: true } } };

// multer reads the uploaded files. memoryStorage keeps each one in memory
// as a Buffer (file.buffer) instead of saving it to a temp folder, because
// processPhoto only needs the bytes. The limits stop it reading a file
// that's too big. defParamCharset: "utf8" keeps names like "Café.jpg" right.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_MB * 1024 * 1024, files: MAX_FILES },
  defParamCharset: "utf8",
});

// Runs one of multer's readers and turns its errors (too big, too many)
// into a 400 with a plain message, instead of the 500 they'd be.
function handleUploadErrors(readFiles) {
  return (req, res, next) => {
    readFiles(req, res, (err) => {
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
  };
}

// Up to 20 files in the "photos" field (upload, #50), or one file in the
// "photo" field (replace, #87).
const receivePhotos = handleUploadErrors(upload.array("photos", MAX_FILES));
const receiveOnePhoto = handleUploadErrors(upload.single("photo"));

// Runs one uploaded file through processPhoto into its own new folder.
// Returns { fileKey, width, height }, or null if it isn't a photo we can
// read. Then the real reason goes to the server log, and anything it wrote
// is removed, so no folder is left without a Photo row.
async function savePhotoFiles(file) {
  const fileKey = uniqueFileKey(file.originalname);
  const folder = path.join(PHOTOS_DIR, fileKey);
  try {
    const { width, height } = await processPhoto(file.buffer, folder);
    return { fileKey, width, height };
  } catch (err) {
    console.error(`Upload of ${file.originalname} failed:`, err);
    await rm(folder, { recursive: true, force: true });
    return null;
  }
}

// The fields the admin pages use for one photo. Shared by every route here,
// so they all answer in the same shape. Load the photo with
// WITH_PRODUCT_COUNT first, for productCount.
function toAdminPhoto(photo) {
  return {
    id: photo.id,
    title: photo.title,
    altText: photo.altText,
    category: photo.category,
    sortOrder: photo.sortOrder,
    isActive: photo.isActive,
    productCount: photo._count.products,
    ...photoUrls(photo),
  };
}

// Checks a photo's labels (#87). Returns { error: "message" } for the first
// problem found, or { data } with the cleaned values, ready for Prisma.
function photoFields(body) {
  const title = cleanText(body.title);
  const altText = cleanText(body.altText);
  // A blank category becomes null ("no category"), like a new photo's.
  const category = optionalText(body.category);
  const { sortOrder } = body;

  if (!title) return { error: "Please enter a title." };
  if (title.length > MAX_TITLE_LENGTH) {
    return {
      error: `The title must be ${MAX_TITLE_LENGTH} characters or fewer.`,
    };
  }
  if (!altText) return { error: "Please describe the photo." };
  if (altText.length > MAX_ALT_TEXT_LENGTH) {
    return {
      error: `The description must be ${MAX_ALT_TEXT_LENGTH} characters or fewer.`,
    };
  }
  if (category && category.length > MAX_CATEGORY_LENGTH) {
    return {
      error: `The category must be ${MAX_CATEGORY_LENGTH} characters or fewer.`,
    };
  }
  // Math.abs covers both ends: -10000 and 10000 are both too far.
  if (!Number.isInteger(sortOrder) || Math.abs(sortOrder) > MAX_SORT_ORDER) {
    return {
      error: `The order must be a whole number from -${MAX_SORT_ORDER} to ${MAX_SORT_ORDER}.`,
    };
  }

  return { data: { title, altText, category, sortOrder } };
}

// The :id from the URL as a number, or null if it isn't a whole number
// (then the route answers 404, the same as an id no photo has).
function photoIdFrom(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) ? id : null;
}

// GET /api/admin/photos: every photo, hidden ones too, in gallery order
// (sortOrder, then oldest first, the same as GET /api/photos).
router.get("/", async (req, res) => {
  const photos = await prisma.photo.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: WITH_PRODUCT_COUNT,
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
    const saved = await savePhotoFiles(file);
    if (!saved) {
      failed.push({ name: file.originalname, error: NOT_A_PHOTO });
      continue;
    }
    const photo = await prisma.photo.create({
      data: {
        title: path.parse(file.originalname).name,
        altText: DEFAULT_ALT_TEXT,
        ...saved,
      },
      include: WITH_PRODUCT_COUNT,
    });
    added.push(toAdminPhoto(photo));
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

// PUT /api/admin/photos/:id: save a photo's labels (#87): title, altText
// (what screen readers say), category (blank for none) and sortOrder
// (lower shows first). Hide/Show has its own route, below.
router.put("/:id", async (req, res) => {
  const id = photoIdFrom(req);
  if (id === null) {
    return res.status(404).json({ error: "Photo not found." });
  }
  // Express 5 leaves req.body undefined when no JSON was sent.
  const { error, data } = photoFields(req.body ?? {});
  if (error) {
    return res.status(400).json({ error });
  }
  try {
    const photo = await prisma.photo.update({
      where: { id },
      data,
      include: WITH_PRODUCT_COUNT,
    });
    res.json(toAdminPhoto(photo));
  } catch (err) {
    // P2025 is Prisma's code for "no row to update": no photo has that id.
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Photo not found." });
    }
    throw err;
  }
});

// PUT /api/admin/photos/:id/active: hide a photo or show it again (#87),
// with { isActive: true } or { isActive: false }, like products (#49). A
// hidden photo leaves the gallery, and its products show their old picture.
router.put("/:id/active", async (req, res) => {
  const id = photoIdFrom(req);
  if (id === null) {
    return res.status(404).json({ error: "Photo not found." });
  }
  const { isActive } = req.body ?? {};
  if (typeof isActive !== "boolean") {
    return res.status(400).json({ error: "isActive must be true or false." });
  }
  try {
    const photo = await prisma.photo.update({
      where: { id },
      data: { isActive },
      include: WITH_PRODUCT_COUNT,
    });
    res.json(toAdminPhoto(photo));
  } catch (err) {
    // P2025: no photo has that id.
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Photo not found." });
    }
    throw err;
  }
});

// POST /api/admin/photos/:id/replace: a new picture for a photo (#87), one
// file in a field called "photo". The id and labels stay, so products using
// it keep working. The files go in a NEW folder (a new fileKey): browsers
// keep a photo for a year (app.js), so the old address would keep showing
// the old picture. Once the row points at the new folder, the old one goes.
router.post("/:id/replace", receiveOnePhoto, async (req, res) => {
  const id = photoIdFrom(req);
  const photo =
    id === null ? null : await prisma.photo.findUnique({ where: { id } });
  if (!photo) {
    return res.status(404).json({ error: "Photo not found." });
  }
  // req.file (one file) is undefined when no file was sent.
  if (!req.file) {
    return res.status(400).json({ error: "Please choose a photo to upload." });
  }

  const saved = await savePhotoFiles(req.file);
  if (!saved) {
    return res.status(400).json({ error: NOT_A_PHOTO });
  }
  const updated = await prisma.photo.update({
    where: { id },
    data: saved,
    include: WITH_PRODUCT_COUNT,
  });
  await rm(path.join(PHOTOS_DIR, photo.fileKey), {
    recursive: true,
    force: true,
  });
  res.json(toAdminPhoto(updated));
});

// DELETE /api/admin/photos/:id: remove a photo for good (#87), its row and
// then its folder. Refused with a 409 while a product still uses it, so no
// product is left pointing at a missing picture. Answers 204 (no content).
router.delete("/:id", async (req, res) => {
  const id = photoIdFrom(req);
  const photo =
    id === null
      ? null
      : await prisma.photo.findUnique({
          where: { id },
          include: { products: { select: { name: true } } },
        });
  if (!photo) {
    return res.status(404).json({ error: "Photo not found." });
  }
  if (photo.products.length > 0) {
    const names = photo.products.map((product) => product.name).join(", ");
    return res.status(409).json({
      error: `This photo is the picture for ${names}. Choose a different photo there first.`,
    });
  }

  await prisma.photo.delete({ where: { id } });
  await rm(path.join(PHOTOS_DIR, photo.fileKey), {
    recursive: true,
    force: true,
  });
  res.status(204).end();
});

export default router;

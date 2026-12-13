// Where photo files live on disk (#83). The import script (scripts/import-photos.js)
// writes into PHOTOS_DIR, and app.js serves UPLOADS_DIR at /uploads.
// The folder is gitignored: photos live on the server's disk, not in git, and
// must be backed up along with the database.

import path from "node:path";

export const UPLOADS_DIR = path.resolve(import.meta.dirname, "../uploads");
export const PHOTOS_DIR = path.join(UPLOADS_DIR, "photos");

// The web addresses of a photo's two web sizes, as app.js serves them at
// /uploads. Used by the photo routes (#85) and, later, the product routes (#86).
export function photoUrls(photo) {
  const base = `/uploads/photos/${photo.fileKey}`;
  return { thumbUrl: `${base}/thumb.webp`, largeUrl: `${base}/large.webp` };
}

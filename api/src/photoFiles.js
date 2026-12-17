// Where photo files live on disk (#83). The import script (scripts/import-photos.js)
// and the admin upload (#50) write into PHOTOS_DIR, and app.js serves
// UPLOADS_DIR at /uploads.
// The folder is gitignored: photos live on the server's disk, not in git, and
// must be backed up along with the database.

import { randomBytes } from "node:crypto";
import path from "node:path";

// On the live site, UPLOADS_DIR comes from a setting (#59), e.g. "/data/uploads"
// on the Railway volume. Otherwise it's api/uploads, as in development.
export const UPLOADS_DIR = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.resolve(import.meta.dirname, "../uploads");
export const PHOTOS_DIR = path.join(UPLOADS_DIR, "photos");

// Every new photo starts with this alt text. #87 adds a way to write a
// better one. Moved here from the import script in #50, so both share it.
export const DEFAULT_ALT_TEXT = "Example of a handmade Cricut project";

// "IMG_0116.HEIC" becomes "img_0116". Anything other than a-z, 0-9, _ or -
// turns into "-", so the key is always a safe folder name and URL.
// Moved here from the import script in #50.
export function toFileKey(fileName) {
  const name = path.parse(fileName).name;
  return name.toLowerCase().replace(/[^a-z0-9_-]+/g, "-");
}

// The fileKey for an uploaded photo (#50): toFileKey plus 6 random
// characters, e.g. "img_0116-3f9a2c". Uploads can't just use the name:
// every iPhone makes its own IMG_0001.HEIC, and a replaced photo (#87) needs
// a new folder so the year-long browser cache never shows the old picture.
export function uniqueFileKey(fileName) {
  return `${toFileKey(fileName)}-${randomBytes(3).toString("hex")}`;
}

// The web addresses of a photo's two web sizes, as app.js serves them at
// /uploads. Used by the photo routes (#85) and by withPicture below.
export function photoUrls(photo) {
  const base = `/uploads/photos/${photo.fileKey}`;
  return { thumbUrl: `${base}/thumb.webp`, largeUrl: `${base}/large.webp` };
}

// Adds the picture fields the web pages use (#86), so they never have to
// choose between a library photo and the old placeholder:
//  thumbUrl / largeUrl: the linked photo's two sizes, or imageUrl for both
//    when the product has no photo or the photo is hidden (isActive false).
//  imageAlt: the photo's alt text, or the product name.
// The raw `photo` row isn't sent: the pages only need these three fields.
// Load the product with include: { photo: true } first. Shared by the
// shop's product routes and the admin product list (#47).
export function withPicture(product) {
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

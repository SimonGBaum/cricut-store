// Where photo files live on disk (#83). The import script (scripts/import-photos.js)
// writes into PHOTOS_DIR, and app.js serves UPLOADS_DIR at /uploads.
// The folder is gitignored: photos live on the server's disk, not in git, and
// must be backed up along with the database.

import path from "node:path";

export const UPLOADS_DIR = path.resolve(import.meta.dirname, "../uploads");
export const PHOTOS_DIR = path.join(UPLOADS_DIR, "photos");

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

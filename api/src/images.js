// Turns one uploaded photo into the three files the site serves (#81).
// The bulk import (#83) and the admin upload (#50) both call processPhoto().
// The files go in api/uploads/photos/<fileKey>/ (fileKey is in the Photo table, #82):
//  master.jpg long edge up to 3000px, kept so the other sizes can be remade later
//  large.webp long edge up to 1600px, for the click-to-enlarge view and product page
//  thumb.webp 480px wide, for grids and product cards
// Every file has its metadata removed, including the GPS location iPhones save.

import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import heicConvert from "heic-convert";

// Puts a color profile back into a JPEG. heic-convert drops the iPhone's
// "Display P3" profile, and without it the colors come out slightly dull.
// The profile goes in an APP2 block right after the JPEG's first 2 bytes.
function addIccProfile(jpeg, icc) {
  const header = Buffer.from("ICC_PROFILE\0\x01\x01", "latin1");
  const length = Buffer.alloc(2);
  length.writeUInt16BE(2 + header.length + icc.length);
  return Buffer.concat([
    jpeg.subarray(0, 2),
    Buffer.from([0xff, 0xe2]),
    length,
    header,
    icc,
    jpeg.subarray(2),
  ]);
}

// input: the photo file's contents (a Buffer). HEIC, JPEG, PNG and WebP work.
// outDir: the folder to write into. It's created if it doesn't exist.
// Returns the master's {width, height } for the Photo row.
export async function processPhoto(input, outDir) {
  let image = input;
  const meta = await sharp(input).metadata();

  // sharp can read a HEIC's details but not its pixels (no HEVC decoder is
  // built in), so heic-convert turns it into a full-quality JPEG first.
  if (meta.format === "heif" && meta.compression === "hevc") {
    const jpeg = Buffer.from(
      await heicConvert({ buffer: input, format: "JPEG", quality: 1 }),
    );
    image = meta.icc ? addIccProfile(jpeg, meta.icc) : jpeg;
  }

  // .rotate() with no angle stands the photo upright using its orientation tag.
  // sharp then converts the colors to standard sRGB and writes NO metadata.
  // Never add .withMetadata() or .keepExif(): that would publish the GPS location.
  const upright = sharp(image).rotate();

  await mkdir(outDir, { recursive: true });
  const [master] = await Promise.all([
    upright
      .clone()
      .resize({
        width: 3000,
        height: 3000,
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({ quality: 90, mozjpeg: true })
      .toFile(path.join(outDir, "master.jpg")),
    upright
      .clone()
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toFile(path.join(outDir, "large.webp")),
    upright
      .clone()
      .resize({ width: 480, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(path.join(outDir, "thumb.webp")),
  ]);

  return { width: master.width, height: master.height };
}

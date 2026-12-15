// Imports every photo in a folder into the photo library (#83).
// Run from the project root:
//  npm run photos:import -- "/mnt/c/Users/simon/Desktop/Photos"
// For each HEIC, JPEG, PNG or WebP file it:
//  1. makes the three sizes with processPhoto() (src/images.js) in
//     api/uploads/photos/<fileKey>/, with GPS and other metadata removed, and
//  2. adds a Photo row (prisma/schema.prisma) pointing at that folder.
// fileKey comes from the file name (IMG_0116.HEIC becomes img_0116). A file whose
// fileKey is already in the library is skipped, so it's safe to run again.
// The original photos are only read, never changed.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "../src/db.js";
import { processPhoto } from "../src/images.js";
import { DEFAULT_ALT_TEXT, PHOTOS_DIR, toFileKey } from "../src/photoFiles.js";

const EXTENSIONS = [".heic", ".jpg", ".jpeg", ".png", ".webp"];

const folderArg = process.argv[2];
if (!folderArg) {
  console.error('Usage: npm run photos:import -- "<folder of photos>"');
  process.exit(1);
}
// npm runs this script inside api/, so a relative path is resolved against
// the folder you ran npm from (INIT_CWD), which is what you'd expect.
const folder = path.resolve(process.env.INIT_CWD ?? ".", folderArg);

let fileNames;
try {
  fileNames = await readdir(folder);
} catch (error) {
  console.error(`Can't read the folder ${folder}: ${error.message}`);
  process.exit(1);
}

const photoFiles = fileNames
  .filter((name) => EXTENSIONS.includes(path.extname(name).toLowerCase()))
  .sort();

console.log(`Found ${photoFiles.length} photos in ${folder}`);
let added = 0;
let skipped = 0;
let failed = 0;

// One at a time: each photo takes a few seconds and a lot of memory.
for (const [i, fileName] of photoFiles.entries()) {
  const fileKey = toFileKey(fileName);
  const label = `[${i + 1}/${photoFiles.length}] ${fileName}`;

  const existing = await prisma.photo.findUnique({ where: { fileKey } });
  if (existing) {
    console.log(
      `${label}: already in the library as photo #${existing.id}, skipped`,
    );
    skipped++;
    continue;
  }

  // If one photo fails, report it and carry on with the rest.
  try {
    const input = await readFile(path.join(folder, fileName));
    const { width, height } = await processPhoto(
      input,
      path.join(PHOTOS_DIR, fileKey),
    );
    const photo = await prisma.photo.create({
      data: {
        title: path.parse(fileName).name,
        altText: DEFAULT_ALT_TEXT,
        fileKey,
        width,
        height,
      },
    });
    console.log(`${label}: added as photo #${photo.id} (${width}x${height})`);
    added++;
  } catch (error) {
    console.error(`${label}: FAILED, ${error.message}`);
    failed++;
  }
}

console.log(`Done: ${added} added, ${skipped} skipped, ${failed} failed.`);
await prisma.$disconnect();
// A non-zero exit code tells npm (and you) that something went wrong.
if (failed > 0) process.exitCode = 1;

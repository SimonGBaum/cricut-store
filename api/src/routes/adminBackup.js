// Download backup (#61): GET /api/admin/backup. Mounted in app.js behind
// requireLogin and requireAdmin, so only the shop owner can use it.
// Sends ONE zip file with everything needed to rebuild the shop:
//  - shop.db: a consistent copy of the database, made with SQLite's
//    VACUUM INTO (safe while the site is being used)
//  - uploads/: every photo file (photoFiles.js says where they live)
//  - BACKUP-INFO.txt: when it was made, what's in it, how to restore it
// The zip is streamed straight to the browser, so even a big backup never
// sits in the server's memory. Railway's own backups are Pro-only, so this
// is the shop's backup plan: download one every month (README section 14).

import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { Router } from "express";
import yazl from "yazl";
import { prisma } from "../db.js";
import { UPLOADS_DIR } from "../photoFiles.js";

const router = Router();

// Every file under a folder, as paths relative to it, like
// "photos/img_0116/thumb.webp". No folder yet (no photos) gives [].
async function listFiles(folder) {
  try {
    const entries = await readdir(folder, {
      recursive: true,
      withFileTypes: true,
    });
    return entries
      .filter((entry) => entry.isFile())
      .map((entry) =>
        path.relative(folder, path.join(entry.parentPath, entry.name)),
      );
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

router.get("/", async (req, res) => {
  // "2026-12-17", for the file name.
  const today = new Date().toISOString().slice(0, 10);
  // A private temporary folder for the database copy.
  const tempDir = await mkdtemp(path.join(tmpdir(), "shop-backup-"));
  const dbCopy = path.join(tempDir, "shop.db");

  try {
    // SQLite writes a clean copy of the whole database. The path is the one
    // made just above, never anything from the request.
    await prisma.$executeRawUnsafe(`VACUUM INTO '${dbCopy}'`);

    const files = await listFiles(UPLOADS_DIR);
    const [users, products, orders, photos] = await Promise.all([
      prisma.user.count(),
      prisma.product.count(),
      prisma.order.count(),
      prisma.photo.count(),
    ]);
    const info = [
      "Shop backup",
      `Made: ${new Date().toISOString()} (UTC)`,
      "",
      `shop.db   the database: ${users} accounts, ${products} products, ${orders} orders, ${photos} photos`,
      `uploads/  ${files.length} photo files`,
      "",
      'To restore it, follow "Restoring a backup" in README section 14.',
      "Keep this file private: it has customers' names, emails and addresses.",
      "",
    ].join("\n");

    const zip = new yazl.ZipFile();
    zip.addFile(dbCopy, "shop.db");
    // Photos are already compressed (JPEG, WebP), so they're stored as-is.
    // Zip files always use "/" between folders, even on Windows.
    for (const file of files) {
      zip.addFile(
        path.join(UPLOADS_DIR, file),
        `uploads/${file.split(path.sep).join("/")}`,
        { compress: false },
      );
    }
    zip.addBuffer(Buffer.from(info), "BACKUP-INFO.txt");
    zip.end();

    // Deletes the temporary copy once the download ends, or stops early.
    res.on("close", () => rm(tempDir, { recursive: true, force: true }));
    // A file that can't be read mid-download stops the download, so a
    // broken zip is never mistaken for a good one.
    zip.on("error", (error) => {
      console.error(error);
      res.destroy(error);
    });
    // Content-Disposition: download it as shop-backup-<date>.zip.
    res.attachment(`shop-backup-${today}.zip`);
    zip.outputStream.pipe(res);
  } catch (error) {
    await rm(tempDir, { recursive: true, force: true });
    throw error;
  }
});

export default router;

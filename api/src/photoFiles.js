// Where photo files live on disk (#83). The import script (scripts/import-photos.js)
// writes into PHOTOS_DIR, and app.js serves UPLOADS_DIR at /uploads.
// The folder is gitignored: photos live on the server's disk, not in git, and
// must be backed up along with the database.

import path from "node:path";

export const UPLOADS_DIR = path.resolve(import.meta.dirname, "../uploads");
export const PHOTOS_DIR = path.join(UPLOADS_DIR, "photos");

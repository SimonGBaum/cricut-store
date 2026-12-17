// Creates the Express app: middleware (JSON, sessions), API routes, error handlers, and (in
// production) serving the built React site. Imported by server.js.
// Kept separate from server.js so the app can be used without starting a server.

import path from "node:path";
import express from "express";
import healthRoutes from "./routes/health.js";
import productRoutes from "./routes/products.js";
import photoRoutes from "./routes/photos.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import orderRoutes from "./routes/orders.js";
import adminRoutes from "./routes/admin.js";
import adminPhotoRoutes from "./routes/adminPhotos.js";
import adminBackupRoutes from "./routes/adminBackup.js";
import { requireLogin } from "./middleware/requireLogin.js";
import { requireAdmin } from "./middleware/requireAdmin.js";
import session from "express-session";
import { PrismaSessionStore } from "./sessionStore.js";
import { UPLOADS_DIR } from "./photoFiles.js";

export const app = express();

// Railway (like most hosts) sends visitors through an HTTPS proxy (#59).
// Trusting that one proxy lets Express see the visitor's original https
// request, so it sends the `secure` login cookie. Without it, logins
// silently fail on the live site.
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// Turns JSON request bodies into `req.body` objects.
app.use(express.json());

// ---- Photo files ----
// Serves api/uploads/ at /uploads, e.g. /uploads/photos/img_0116/thumb.webp.
// It sits above the sessions on purpose: images don't need a login, and
// skipping the session lookup saves a database read for every picture.
// A photo's files never change once written (a replaced photo gets a new
// fileKey, #87), so browsers may keep them for a year without asking again.
app.use(
  "/uploads",
  express.static(UPLOADS_DIR, {
    maxAge: "365d",
    immutable: true,
    index: false,
  }),
);
// A missing photo is a plain 404. Without this, production would answer
// with the React page instead.
app.use("/uploads", (req, res) => {
  res.status(404).end();
});

// ---- Login sessions ----
// express-session gives every request a `req.session` object. When a route
// saves something on it (login saves `userId`), the browser gets a cookie
// holding a signed session ID, and the server keeps the data itself.
// Settings come from README section 11.

// Without a secret, anyone could forge a session cookie. Stop at startup
// instead of running insecurely.
if (!process.env.SESSION_SECRET) {
  throw new Error(
    "SESSION_SECRET is missing. Copy it from .env.example into .env",
  );
}
// On the live site (#59), "change-me" or a short secret could be guessed.
// Make a good one with:
//   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
if (
  process.env.NODE_ENV === "production" &&
  (process.env.SESSION_SECRET === "change-me" ||
    process.env.SESSION_SECRET.length < 32)
) {
  throw new Error(
    "SESSION_SECRET is too weak for production. Use 32 or more random characters (see .env.example).",
  );
}

app.use(
  session({
    // Signs the cookie so it can't be tampered with.
    secret: process.env.SESSION_SECRET,
    // Don't re-save a session that didn't change during the request.
    resave: false,
    // Don't create a session (or send a cookie) until someone logs in.
    saveUninitialized: false,
    // Every request resets the 7-day clock, so active customers stay logged in.
    rolling: true,
    cookie: {
      // Page JavaScript can't read the cookie, which blocks a common kind of theft.
      httpOnly: true,
      // Other sites can't send our cookie with their POSTs (CSRF protection; see README 11).
      sameSite: "lax",
      // HTTPS-only in production. Off in development because localhost is plain HTTP.
      secure: process.env.NODE_ENV === "production",
      // 7 days, in milliseconds.
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
    // Save sessions in the database's Session table (sessionStore.js), so a
    // server restart doesn't log everyone out.
    store: new PrismaSessionStore(),
  }),
);

// ---- API routes ----
app.use("/api/health", healthRoutes);
app.use("/api/products", productRoutes);
app.use("/api/photos", photoRoutes);
app.use("/api/auth", authRoutes);
// Every /api/users route is for logged-in customers only, so requireLogin
// guards the whole mount. Logged-out requests get a 401 and never reach users.js.
app.use("/api/users", requireLogin, userRoutes);
// Placing and viewing orders needs a login too (Phase 5, #39).
app.use("/api/orders", requireLogin, orderRoutes);
// The photo library's admin routes (#48). It sits above /api/admin, so a
// photo request is answered here instead of going through admin.js first.
app.use("/api/admin/photos", requireLogin, requireAdmin, adminPhotoRoutes);
// Download backup (#61), for the shop owner only. Also above /api/admin.
app.use("/api/admin/backup", requireLogin, requireAdmin, adminBackupRoutes);
// Admin tools, for the shop owner only (Phase 6, #45). requireLogin runs
// first (logged out: 401), then requireAdmin (logged in, not admin: 403).
app.use("/api/admin", requireLogin, requireAdmin, adminRoutes);

// Any /api URL that didn't match a route above.
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found" });
});

// ---- Production: serve the React app ----
// In development Vite serves the React app, so this only runs in production.
if (process.env.NODE_ENV === "production") {
  const webDist = path.resolve(import.meta.dirname, "../../web/dist");
  app.use(express.static(webDist));
  // React Router handles page URLs in the browser, so every non-API URL
  // gets the same index.html.
  app.get("/{*splat}", (req, res) => {
    res.sendFile(path.join(webDist, "index.html"));
  });
}

// ---- Error handler ----
// Express sends any thrown error here (it has 4 arguments, which is how
// Express knows it's an error handler). It must be added last.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

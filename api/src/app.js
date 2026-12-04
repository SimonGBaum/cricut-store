// Creates the Express app: middleware, API routes, error handlers, and (in
// production) serving the built React site. Imported by server.js.
// Kept separate from server.js so the app can be used without starting a server.

import path from "node:path";
import express from "express";
import healthRoutes from "./routes/health.js";
import productRoutes from "./routes/products.js";
import authRoutes from "./routes/auth.js";

export const app = express();

// Turns JSON request bodies into `req.body` objects.
app.use(express.json());

// ---- API routes ----
app.use("/api/health", healthRoutes);
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
// TODO (Phase 3): app.use("/api/users", userRoutes);
// TODO (Phase 5): app.use("/api/orders", orderRoutes);
// TODO (Phase 6): app.use("/api/admin", adminRoutes);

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

// Middleware that blocks logged-out visitors from a route.
// Express runs it before the route's handler. If someone is logged in, it
// calls next() and the handler runs as usual. If not, it replies 401 and the
// handler never runs.
//
// Use it on one route:
//  router.get("/me", requireLogin, async (req, res) => { ... });
// or on every route in a file, from app.js:
//  app.use("/api/orders", requireLogin, orderRoutes);
//
// app.js puts it in front of every /api/users route (Phase 3 profile).
// Phase 5 (orders) will use it too, and requireAdmin (#45) will build on it.

// 401 = "Unauthorized": you need to log in first. (Logged in but not allowed,
// like a customer opening an admin page, is 403. That's requireAdmin's job.)
export function requireLogin(req, res, next) {
  // Login (#14) saves only the user's id in the session. No id means nobody
  // is logged in: no cookie, logged out, or the session expired.
  if (!req.session.userId) {
    return res.status(401).json({ error: "Please log in to continue." });
  }

  // This doesn't look the user up in the database. That keeps it fast, and
  // a route that needs the user's details looks them up itself, just like
  // GET /api/auth/me does.
  next();
}

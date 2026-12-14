// Middleware that lets only admins through (#45). It runs after
// requireLogin, which has already checked that someone is logged in:
//  app.use("/api/admin", requireLogin, requireAdmin, adminRoutes);
// So logged-out visitors get requireLogin's 401, and logged-in customers
// get this 403.
//
// The session only holds the user's id (login, #14), so the role is looked
// up fresh every time. That way, taking away someone's admin role in Prisma
// Studio works on their very next request, without logging them out.

import { prisma } from "../db.js";

// 403 = "Forbidden": we know who you are, but you're not allowed in.
export async function requireAdmin(req, res, next) {
  const user = await prisma.user.findUnique({
    where: { id: req.session.userId },
    // Only the role is needed here.
    select: { role: true },
  });
  // user is null if the account was deleted after login. ?. handles that.
  if (user?.role !== "admin") {
    return res.status(403).json({ error: "Admins only." });
  }
  next();
}

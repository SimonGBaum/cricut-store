// Profile routes, mounted at /api/users in app.js.
// app.js puts requireLogin (#22) in front of this whole file, so every route
// here can count on req.session.userId being set.
// #24 adds GET /me. #25-#27 add the PUT routes for editing the profile,
// email, and password.

import { Router } from "express";
import { prisma } from "../db.js";

const router = Router();

// GET /api/users/me: the logged-in customer's own profile.
// Success: 200 with the user (never passwordHash).
router.get("/me", async (req, res) => {
  // Look the user up fresh on every request, so the profile page always
  // shows what's in the database right now.
  const user = await prisma.user.findUnique({
    where: { id: req.session.userId },
    // Never send the hash to the browser, not even to its owner.
    omit: { passwordHash: true },
  });

  // The session can outlive the account (say, she deleted it in Prisma
  // Studio). /api/auth/me answers null here because "nobody" is a normal
  // answer there. This route is only for logged-in customers, though, so a
  // missing account is an error.
  if (!user) {
    return res.status(404).json({ error: "Account not found." });
  }

  res.json(user);
});

export default router;

// Profile routes, mounted at /api/users in app.js.
// app.js puts requireLogin (#22) in front of this whole file, so every route
// here can count on req.session.userId being set.
// #24 adds GET /me. #25 adds PUT /me (name, phone, address). #26 and #27
// add changing the email and password.

import { Router } from "express";
import { prisma } from "../db.js";
import { cleanText, optionalText } from "../validation.js";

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

// PUT /api/users/me: update the logged-in customer's name, phone, and address.
// Body: { firstName, lastName, phone, street, city, state, zip }
// Success: 200 with the updated user (never passwordHash).
router.put("/me", async (req, res) => {
  // Express 5 leaves req.body undefined when no JSON was sent.
  const body = req.body ?? {};

  // Same rule and message as register.
  const firstName = cleanText(body.firstName);
  const lastName = cleanText(body.lastName);
  if (!firstName || !lastName) {
    return res.status(400).json({ error: "First and last name are required." });
  }

  // Build the update by hand, one known field at a time. Passing req.body
  // straight to Prisma would let anyone change fields this form doesn't
  // have. For example, sending { "role": "admin" } would make them an admin.
  // Email (#26) and password (#27) get their own routes with extra checks.
  const data = {
    firstName,
    lastName,
    phone: optionalText(body.phone),
    street: optionalText(body.street),
    city: optionalText(body.city),
    state: optionalText(body.state),
    zip: optionalText(body.zip),
  };

  try {
    const user = await prisma.user.update({
      where: { id: req.session.userId },
      data,
      omit: { passwordHash: true },
    });
    res.json(user);
  } catch (err) {
    // P2025 is Prisma's code for "there was no record to update": the
    // account was deleted after login. Same answer as GET /me.
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Account not found." });
    }
    // Anything else is a real problem. Re-throwing sends it to the error
    // handler in app.js (500).
    throw err;
  }
});

export default router;

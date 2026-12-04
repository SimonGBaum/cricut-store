// Auth routes, mounted at /api/auth in app.js.
// Uses db.js to save new users and bcryptjs to hash their passwords.
// #13 adds register; login, logout, and "who am I" come in #14-#16.

import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../db.js";

const router = Router();

// Turns a form value into a trimmed string. Anything that isn't a string
// (a missing field, a number, an object) becomes "", so the checks below
// only ever deal with strings.
function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

// A deliberately loose email check: "something@something.something" with no
// spaces. Stricter patterns end up rejecting real addresses. The only true
// test is sending an email, which is a later feature.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth/register: create a customer account.
// Body: { email, password, firstName, lastName }
// This does NOT log the user in. Logging in is /login's job (#14).
router.post("/register", async (req, res) => {
  // Express 5 leaves req.body undefined when no JSON was sent.
  const body = req.body ?? {};

  // Lower-case emails so "Amy@Example.com" and "amy@example.com" are one account.
  const email = cleanText(body.email).toLowerCase();
  const firstName = cleanText(body.firstName);
  const lastName = cleanText(body.lastName);
  // Passwords are NOT trimmed: a space can be part of someone's password.
  const password = typeof body.password === "string" ? body.password : "";
  if (!firstName || !lastName) {
    return res.status(400).json({ error: "First and last name are required." });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return res
      .status(400)
      .json({ error: "Please enter a valid email address." });
  }
  if (password.length < 8) {
    return res
      .status(400)
      .json({ error: "Password must be at least 8 characters." });
  }
  // bcrypt ignores everything after 72 bytes, so a longer password would
  // only *look* stronger. Better to say so up front.
  if (password.length > 72) {
    return res
      .status(400)
      .json({ error: "Password must be 72 characters or fewer." });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    // 409 = "Conflict": the request clashes with something that already exists.
    return res
      .status(409)
      .json({ error: "An account with that email already exists." });
  }
  // If two sign-ups with the same email arrive at the exact same moment, the
  // @unique rule on User.email still blocks the second one. It just gets a
  // 500 instead of this 409, which is fine for a small shop.

  // 10 "salt rounds" sets how much work hashing takes: slow enough to make
  // guessing passwords expensive, fast enough that sign-up feels instant.
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    // `role` is left out on purpose, so it always gets the schema default,
    // "customer". If we copied it from req.body, anyone could sign up as an admin.
    data: { email, passwordHash, firstName, lastName },
    // Never send the hash back to the browser, not even to its owner.
    omit: { passwordHash: true },
  });
  // 201 = "Created".
  res.status(201).json(user);
});

export default router;

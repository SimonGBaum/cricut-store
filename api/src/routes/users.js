// Profile routes, mounted at /api/users in app.js.
// app.js puts requireLogin (#22) in front of this whole file, so every route
// here can count on req.session.userId being set.
// #24 adds GET /me. #25 adds PUT /me (name, phone, address). #26 adds
// PUT /me/email. #27 adds PUT /me/password.

import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../db.js";
import {
  cleanText,
  EMAIL_PATTERN,
  optionalText,
  passwordProblem,
} from "../validation.js";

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

// PUT /api/users/me/email: change the email the customer logs in with.
// Body: { email, currentPassword }
// Success: 200 with the updated user (never passwordHash).
// The email is the login, so this asks for the current password too.
// Otherwise anyone at a computer that was left logged in could switch the
// email to their own and take over the account.
router.put("/me/email", async (req, res) => {
  const body = req.body ?? {};

  // Same clean-up as register: trimmed and lower-cased.
  const email = cleanText(body.email).toLowerCase();
  // Passwords are never trimmed (same as login).
  const currentPassword =
    typeof body.currentPassword === "string" ? body.currentPassword : "";

  if (!EMAIL_PATTERN.test(email)) {
    return res
      .status(400)
      .json({ error: "Please enter a valid email address." });
  }
  if (!currentPassword) {
    return res
      .status(400)
      .json({ error: "Please enter your current password." });
  }

  // This lookup needs passwordHash to check the password, so no `omit`.
  const user = await prisma.user.findUnique({
    where: { id: req.session.userId },
  });
  if (!user) {
    return res.status(404).json({ error: "Account not found." });
  }

  // Check the password before looking at anyone else's account, so only the
  // real owner can find out whether an email is already in use.
  const passwordMatches = await bcrypt.compare(
    currentPassword,
    user.passwordHash,
  );
  if (!passwordMatches) {
    // 400, not 401: in this app 401 means "please log in", and they are
    // logged in. They just typed the wrong password.
    return res
      .status(400)
      .json({ error: "Your current password is incorrect." });
  }

  // Is someone else already using this email? If the match is their own
  // account (they typed their current email), that's fine: saving it again
  // changes nothing.
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && existing.id !== user.id) {
    // 409 = "Conflict". Same message as register.
    return res
      .status(409)
      .json({ error: "An account with that email already exists." });
  }
  // As with register, if two people grab the same email at the exact same
  // moment, the @unique rule on User.email still blocks the second one. It
  // just gets a 500 instead of this 409.

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { email },
    // Never send the hash to the browser.
    omit: { passwordHash: true },
  });
  res.json(updated);
});

// PUT /api/users/me/password: change the password.
// Body: { currentPassword, newPassword }
// Success: 200 with { ok: true }. Nothing else is sent back: the profile
// didn't change, and a password (or its hash) never goes to the browser.
// Like changing the email, this asks for the current password first, so
// someone at a computer that was left logged in can't lock the owner out.
router.put("/me/password", async (req, res) => {
  const body = req.body ?? {};

  // Passwords are never trimmed (same as register and login).
  const currentPassword =
    typeof body.currentPassword === "string" ? body.currentPassword : "";
  const newPassword =
    typeof body.newPassword === "string" ? body.newPassword : "";

  if (!currentPassword) {
    return res
      .status(400)
      .json({ error: "Please enter your current password." });
  }

  // Same rules and messages as register.
  const problem = passwordProblem(newPassword);
  if (problem) {
    return res.status(400).json({ error: problem });
  }

  // This lookup needs passwordHash to check the password, so no `omit`.
  const user = await prisma.user.findUnique({
    where: { id: req.session.userId },
  });
  if (!user) {
    return res.status(404).json({ error: "Account not found." });
  }

  const passwordMatches = await bcrypt.compare(
    currentPassword,
    user.passwordHash,
  );
  if (!passwordMatches) {
    // 400, not 401, for the same reason as the email route: they ARE
    // logged in, they just typed the wrong password.
    return res
      .status(400)
      .json({ error: "Your current password is incorrect." });
  }

  // Same cost (10) as register.
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  // This browser stays logged in. Other devices do too for now; logging
  // them out after a password change is a possible later improvement.
  res.json({ ok: true });
});

export default router;

// Auth routes, mounted at /api/auth in app.js.
// Uses db.js to save new users and bcryptjs to hash their passwords.
// #13 adds register, #14 adds login, #15 adds logout, #16 adds "who am I" (/me).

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

// Every login failure gets this exact message (README section 11). If
// "no such email" and "wrong password" had different messages, anyone could
// use the login form to find out who has an account.
const LOGIN_FAILED = "Email or password is incorrect.";

// A real bcrypt hash of a throwaway password, made once when the server
// starts. When the email isn't found we still check the password against this,
// so a missing account takes as long to reject as a wrong password. Otherwise
// the faster "no account" response would give the same secret away by timing.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

// POST /api/auth/login: check the email and password, then start a session.
// Body: { email, password }
// Success: 200 with the user (never passwordHash), plus a session cookie.
router.post("/login", async (req, res) => {
  const body = req.body ?? {};

  // Same clean-up as register, so " Amy@Example.com" finds amy@example.com.
  const email = cleanText(body.email).toLowerCase();
  // Not trimmed, same as register.
  const password = typeof body.password === "string" ? body.password : "";

  // An empty form says nothing about which accounts exist, so it can get its
  // own clearer message.
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  // This lookup does need passwordHash (to check against), so no `omit` here.
  // It gets removed before the response is sent.
  const user = await prisma.user.findUnique({ where: { email } });

  // bcrypt.compare hashes the typed password the same way and checks for a
  // match. It always runs, against the dummy hash when there is no user.
  const passwordMatches = await bcrypt.compare(
    password,
    user ? user.passwordHash : DUMMY_HASH,
  );
  if (!user || !passwordMatches) {
    // 401 = "Unauthorized": the login details are wrong.
    return res.status(401).json({ error: LOGIN_FAILED });
  }

  // Throw away any session this browser already had and start a fresh one
  // with a new ID. This blocks "session fixation", where an attacker plants a
  // session ID they know and waits for the victim to log in with it.
  // regenerate() takes a callback, so it's wrapped in a Promise for `await`.
  // If it fails, the rejection goes to the error handler in app.js (500).
  await new Promise((resolve, reject) => {
    req.session.regenerate((err) => (err ? reject(err) : resolve()));
  });

  // The session stores only the user's id (README section 11). Everything
  // else gets looked up fresh when it's needed, so it never goes stale.
  req.session.userId = user.id;

  // Save now, before replying, so a request that comes right after login
  // (like GET /me in #16) already sees the session.
  await new Promise((resolve, reject) => {
    req.session.save((err) => (err ? reject(err) : resolve()));
  });

  // Copy every field except passwordHash into `safeUser` and send that.
  // The underscore name means "deliberately unused".
  const { passwordHash: _passwordHash, ...safeUser } = user;
  res.json(safeUser);
});

// POST /api/auth/logout: end the session.
// No body needed. Always replies 200 { ok: true }, even if the user wasn't
// logged in, because "make sure I'm logged out" should never fail.
router.post("/logout", async (req, res) => {
  // destroy() deletes the session from the server's store. Even if someone
  // copied the cookie, the ID in it no longer points to anything, so it's
  // useless (README section 11). Like regenerate() and save() in /login, it
  // takes a callback, so it's wrapped in a Promise for `await`. If it fails,
  // the rejection goes to the error handler in app.js (500).
  await new Promise((resolve, reject) => {
    req.session.destroy((err) => (err ? reject(err) : resolve()));
  });

  // Also tell the browser to delete the cookie so it stops sending a dead ID.
  // "connect.sid" is express-session's default cookie name (app.js doesn't
  // set its own). The options must match app.js, or the browser treats this
  // as a different cookie and keeps the old one.
  res.clearCookie("connect.sid", {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  // All API responses are JSON (README section 10).
  res.json({ ok: true });
});

// GET /api/auth/me: who is logged in right now?
// Success: 200 with the user (never passwordHash), or 200 with `null` when
// nobody is logged in. "Nobody" is a normal answer here, not an error, so
// it isn't a 401. The React app asks this on every page load.
router.get("/me", async (req, res) => {
  // Login (#14) put only the id in the session. No session, or a logged-out
  // one, means there's no userId.
  const userId = req.session.userId;
  if (!userId) {
    return res.json(null);
  }

  // Look the user up fresh instead of trusting a copy saved at login, so a
  // changed name or role shows up right away (README section 11).
  const user = await prisma.user.findUnique({
    where: { id: userId },
    // Same as register: never send the hash to the browser.
    omit: { passwordHash: true },
  });

  // If the account was deleted after login, the session points at nobody.
  // findUnique returns null then, which is the right answer anyway.
  res.json(user);
});

export default router;

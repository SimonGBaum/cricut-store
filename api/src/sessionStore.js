// Keeps login sessions in the database (the Session table) instead of in
// memory, so restarting the server doesn't log everyone out (#23).
// app.js gives this to express-session as its `store`. It's plain Prisma,
// so no extra package is needed (README section 11).

import session from "express-session";
import { prisma } from "./db.js";

// How often to delete expired sessions: once an hour, in milliseconds.
const CLEANUP_EVERY_MS = 60 * 60 * 1000;

// express-session calls store methods the older Node way: the last argument
// is a callback, `done`, called as done(error) or done(null, result).
// Prisma returns Promises instead. This helper connects the two.
function finish(promise, done) {
  promise.then(
    (result) => done(null, result),
    (err) => done(err),
  );
}

// When a session runs out, as a Date. app.js sets cookie.maxAge (7 days),
// so express-session always fills in cookie.expires for us.
function expiryOf(sess) {
  return new Date(sess.cookie.expires);
}

// session.Store is express-session's base class. It handles the shared
// work, and we fill in how to read, save, delete, and refresh one row.
export class PrismaSessionStore extends session.Store {
  constructor() {
    super();
    // Clear out expired rows once at startup, then every hour. unref() means
    // this timer alone won't keep Node running, so scripts that import
    // app.js can still finish and exit.
    this.deleteExpired();
    setInterval(() => this.deleteExpired(), CLEANUP_EVERY_MS).unref();
  }

  // Find a session by its ID (from the cookie). Answering null means "no
  // such session", and express-session treats the visitor as logged out.
  get(sid, done) {
    const load = async () => {
      const row = await prisma.session.findUnique({ where: { sid } });
      if (!row) {
        return null;
      }
      // Past its expiry: delete it now instead of waiting for the hourly cleanup.
      if (row.expiresAt <= new Date()) {
        await prisma.session.deleteMany({ where: { sid } });
        return null;
      }
      return JSON.parse(row.data);
    };
    finish(load(), done);
  }

  // Save a new or changed session (login calls this). "upsert" = update the
  // row if it exists, otherwise create it.
  set(sid, sess, done) {
    const data = JSON.stringify(sess);
    const expiresAt = expiryOf(sess);
    finish(
      prisma.session.upsert({
        where: { sid },
        create: { sid, data, expiresAt },
        update: { data, expiresAt },
      }),
      done,
    );
  }

  // Delete a session (logout, and login's regenerate()). deleteMany doesn't
  // complain if the row is already gone, so logging out twice is still fine.
  destroy(sid, done) {
    finish(prisma.session.deleteMany({ where: { sid } }), done);
  }

  // Called when a request used the session without changing it. Because of
  // `rolling: true` in app.js, each visit pushes the expiry 7 days out again,
  // so only expiresAt needs updating.
  touch(sid, sess, done) {
    finish(
      prisma.session.updateMany({
        where: { sid },
        data: { expiresAt: expiryOf(sess) },
      }),
      done,
    );
  }

  // Delete every session whose time is up. If this fails, old rows just stay
  // a little longer, so log the error instead of crashing the server.
  deleteExpired() {
    prisma.session
      .deleteMany({ where: { expiresAt: { lt: new Date() } } })
      .catch((err) => console.error("Session cleanup failed:", err));
  }
}

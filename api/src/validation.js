// Small helpers for checking what the browser sends. The route files share
// them, so register (auth.js) and profile edits (users.js) follow the same
// rules.

// Turns a form value into a trimmed string. Anything that isn't a string
// (a missing field, a number, an object) becomes "", so the checks in the
// routes only ever deal with strings.
export function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

// For optional fields like phone and address. An empty box becomes null,
// which is how the database stores "not given" (a brand-new account has
// null there too).
export function optionalText(value) {
  return cleanText(value) || null;
}

// A deliberately loose email check: "something@something.something" with no
// spaces. Stricter patterns end up rejecting real addresses. The only true
// test is sending an email, which is a later feature.
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The password rules, shared by register (auth.js) and change password
// (users.js) so the two can't drift apart. Returns the problem as a
// message, or "" when the password is OK.
export function passwordProblem(password) {
  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }
  // bcrypt ignores everything after 72 bytes, so a longer password would
  // only *look* stronger. Better to say so up front.
  if (password.length > 72) {
    return "Password must be 72 characters or fewer.";
  }
  return "";
}

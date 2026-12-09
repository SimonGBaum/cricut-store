// Form checks shared by more than one page. They copy the server's rules
// (api/src/validation.js), so customers see mistakes instantly. The server
// still checks everything itself.

// The same loose email check the server uses.
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The same password rules and messages as the server's passwordProblem().
// Returns the problem as a message, or "" when the password is OK.
export function passwordProblem(password) {
  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }
  if (password.length > 72) {
    return "Password must be 72 characters or fewer.";
  }
  return "";
}

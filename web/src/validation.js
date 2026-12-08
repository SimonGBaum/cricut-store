// Form checks shared by more than one page. They copy the server's rules
// (api/src/validation.js), so customers see mistakes instantly. The server
// still checks everything itself.

// The same loose email check the server uses.
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

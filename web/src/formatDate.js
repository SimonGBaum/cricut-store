// Turns a date from the API into words:
// formatDate("2026-12-14T15:04:05.000Z") → "December 14, 2026".
// The API sends dates as text (ISO format), so new Date() turns it back into
// a date first. Used by OrderConfirmationPage and OrderHistory.

export function formatDate(isoText) {
  return new Date(isoText).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// Turns whole cents into a dollar string: formatPrice(2499) → "$24.99".
// Used by ProductCard and ProductPage. Prices are stored as cents (see schema.prisma).

export function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

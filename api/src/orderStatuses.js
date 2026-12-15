// Every order status, in the order an order moves through them (README
// section 12). Shipped is the end for shipped orders, Picked Up for pickup
// ones, and Cancelled can happen at any point. The admin routes check
// against this list (#51, #52). The web app has the same list in
// web/src/orderStatuses.js: change both together.

export const ORDER_STATUSES = [
  "Received",
  "In Progress",
  "Ready",
  "Shipped",
  "Picked Up",
  "Cancelled",
];

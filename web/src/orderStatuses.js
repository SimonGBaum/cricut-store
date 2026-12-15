// Every order status, in the order an order moves through them (README
// section 12). The admin pages use it for the status filter (#51) and the
// status menu (#52). The server has the same list in
// api/src/orderStatuses.js: change both together.

export const ORDER_STATUSES = [
  "Received",
  "In Progress",
  "Ready",
  "Shipped",
  "Picked Up",
  "Cancelled",
];

// The "Order History" section at the bottom of the profile page (#42).
// Loads the customer's orders from GET /api/orders (newest first) and shows
// each one's number, date, status, item count and subtotal. Each row links
// to that order's page, /orders/:id. It loads on its own, so if this list
// fails, the rest of the profile still shows.

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { apiGet } from "../api.js";
import { formatDate } from "../formatDate.js";
import { formatPrice } from "../formatPrice.js";
import FormMessage from "./FormMessage.jsx";

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Runs once when the profile page opens.
  useEffect(() => {
    apiGet("/api/orders")
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // What goes under the heading: one of four things.
  let content;
  if (loading) {
    content = <p className="text-stone-500">Loading your orders...</p>;
  } else if (error) {
    content = (
      <FormMessage>{`We couldn't load your orders (${error}).`}</FormMessage>
    );
  } else if (orders.length === 0) {
    content = (
      <p className="text-stone-600">
        You haven't placed any orders yet.{" "}
        <Link to="/" className="font-medium text-rose-600 underline">
          Browse the shop
        </Link>
      </p>
    );
  } else {
    content = (
      <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200">
        {orders.map((order) => (
          <li key={order.id}>
            {/* The whole row is one link, so it's easy to click. */}
            <Link
              to={`/orders/${order.id}`}
              className="flex items-center justify-between gap-4 p-4 hover:bg-stone-50"
            >
              <div>
                <p className="font-semibold">Order #{order.id}</p>
                <p className="text-sm text-stone-500">
                  {formatDate(order.createdAt)} · {order.itemCount}{" "}
                  {order.itemCount === 1 ? "item" : "items"} ·{" "}
                  {order.deliveryMethod === "ship" ? "Shipping" : "Pickup"}
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium">{formatPrice(order.totalCents)}</p>
                <span className="rounded-full bg-rose-50 px-2 py-0.5 text-sm font-medium text-rose-700">
                  {order.status}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section aria-labelledby="order-history" className="mt-8">
      <h2 id="order-history" className="mb-4 text-xl font-semibold">
        Order history
      </h2>
      {content}
    </section>
  );
}

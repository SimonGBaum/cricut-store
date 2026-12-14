// The "/orders/:id" page (#41): where checkout lands after Place order.
// Loads the order from GET /api/orders/:id and shows its number, date,
// status, items, delivery and notes, plus what happens next. App.jsx wraps
// this page in RequireLogin, and the server only sends the customer's own
// orders. Names and prices come from the saved order (copied when it was
// placed), not the cart, which is already empty by now (#40).

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { apiGet } from "../api.js";
import { formatPrice } from "../formatPrice.js";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingMessage from "../components/LoadingMessage.jsx";

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Runs again whenever the id in the URL changes.
  useEffect(() => {
    setLoading(true);
    setError("");
    apiGet(`/api/orders/${id}`)
      .then(setOrder)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingMessage text="Loading your order..." />;
  if (error) return <ErrorMessage what="this order" detail={error} />;

  // All the quantities added up, e.g. 2 mugs + 1 shirt = 3 items.
  const itemCount = order.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );
  // createdAt arrives as text like "2026-12-14T15:04:05.000Z". new Date()
  // turns it back into a date, and toLocaleDateString writes it out as
  // "December 14, 2026".
  const placedOn = new Date(order.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Thank you for your order!</h1>
        <p className="mt-2 text-stone-600">
          Order #{order.id}, placed {placedOn}
        </p>
        <p className="mt-1">
          Status:{" "}
          <span className="rounded-full bg-rose-50 px-2 py-0.5 text-sm font-medium text-rose-700">
            {order.status}
          </span>
        </p>
      </div>

      <section
        aria-labelledby="order-next"
        className="rounded-lg border border-rose-200 bg-rose-50 p-4"
      >
        <h2 id="order-next" className="mb-1 font-semibold">
          What happens next
        </h2>
        <p className="text-sm text-stone-700">
          Nothing has been charged. We'll look over your order, get in touch if
          we have any questions, and send you an invoice. Shipping (if any) is
          added to your invoice.
        </p>
      </section>

      <section aria-labelledby="order-items">
        <h2 id="order-items" className="mb-2 text-xl font-semibold">
          Items
        </h2>
        <ul className="divide-y divide-stone-200 border-y border-stone-200">
          {order.items.map((item) => (
            <li key={item.id} className="flex gap-4 py-3">
              <div className="flex-1">
                <p className="font-semibold">{item.productName}</p>
                {item.personalization && (
                  <p className="text-sm text-stone-600">
                    Note: {item.personalization}
                  </p>
                )}
                <p className="text-sm text-stone-500">
                  {item.quantity} × {formatPrice(item.priceCents)}
                </p>
              </div>
              <p className="font-medium">
                {formatPrice(item.priceCents * item.quantity)}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="order-delivery">
        <h2 id="order-delivery" className="mb-2 text-xl font-semibold">
          Delivery
        </h2>
        {order.deliveryMethod === "ship" ? (
          <address className="not-italic">
            Ship to:
            <br />
            {order.shipName}
            <br />
            {order.shipStreet}
            <br />
            {order.shipCity}, {order.shipState} {order.shipZip}
          </address>
        ) : (
          <p>Local pickup. We'll contact you to arrange a time.</p>
        )}
      </section>

      {order.customerNotes && (
        <section aria-labelledby="order-notes">
          <h2 id="order-notes" className="mb-2 text-xl font-semibold">
            Your notes
          </h2>
          {/* whitespace-pre-line keeps the line breaks they typed. */}
          <p className="whitespace-pre-line">{order.customerNotes}</p>
        </section>
      )}

      <div className="rounded-lg border border-stone-200 bg-stone-50 p-4">
        <p className="flex justify-between font-semibold">
          <span>
            Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
          </span>
          <span>{formatPrice(order.totalCents)}</span>
        </p>
        <p className="mt-1 text-sm text-stone-600">
          Shipping (if any) is added to your invoice.
        </p>
      </div>

      <Link
        to="/"
        className="inline-block rounded bg-rose-600 px-4 py-2 text-white hover:bg-rose-700"
      >
        Continue shopping
      </Link>
    </div>
  );
}

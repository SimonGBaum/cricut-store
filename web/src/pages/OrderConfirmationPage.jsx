// The "/orders/:id" page: one order's details and status (#43). Checkout
// lands here after Place order (#41), and each row of the profile page's
// Order history links here too (#42). Loads the order from
// GET /api/orders/:id. App.jsx wraps this page in RequireLogin, and the
// server only sends the customer's own orders. Names and prices come from
// the saved order (copied when it was placed), not the cart.

import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { apiGet } from "../api.js";
import { formatDate } from "../formatDate.js";
import { formatPrice } from "../formatPrice.js";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingMessage from "../components/LoadingMessage.jsx";
import OrderStatus from "../components/OrderStatus.jsx";
import { usePageTitle } from "../usePageTitle.js";

export default function OrderConfirmationPage() {
  const { id } = useParams();
  usePageTitle(`Order #${id}`);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // CheckoutPage sends { justPlaced: true } along with the link (#43), so
  // the thank-you only shows right after ordering, not when the order is
  // opened again from the profile page. ?. because state is null then.
  const location = useLocation();
  const justPlaced = location.state?.justPlaced === true;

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
  // e.g. "December 14, 2026" (formatDate.js).
  const placedOn = formatDate(order.createdAt);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      {justPlaced && (
        <p
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-4 text-lg font-semibold text-green-800"
        >
          Thank you for your order!
        </p>
      )}

      <div>
        <h1 className="text-3xl font-bold">Order #{order.id}</h1>
        <p className="mt-1 text-stone-600">Placed {placedOn}</p>
      </div>

      <OrderStatus
        status={order.status}
        deliveryMethod={order.deliveryMethod}
      />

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

      <div className="flex gap-3">
        <Link
          to="/"
          className="rounded bg-rose-600 px-4 py-2 text-white hover:bg-rose-700"
        >
          Continue shopping
        </Link>
        <Link
          to="/profile"
          className="rounded border border-stone-300 px-4 py-2 hover:bg-stone-50"
        >
          All my orders
        </Link>
      </div>
    </div>
  );
}

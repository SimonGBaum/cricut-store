// The "/admin/orders/:id" page (#51): one order, with everything she needs
// to make it and send the invoice: the customer's contact details, the
// items and notes, and the delivery. Loads GET /api/admin/orders/:id.
// App.jsx wraps it in RequireAdmin. The status menu comes in #52.

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { apiGet } from "../../api.js";
import { formatDate } from "../../formatDate.js";
import { formatPrice } from "../../formatPrice.js";
import ErrorMessage from "../../components/ErrorMessage.jsx";
import LoadingMessage from "../../components/LoadingMessage.jsx";
import OrderStatus from "../../components/OrderStatus.jsx";

export default function AdminOrderPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Runs again whenever the id in the URL changes.
  useEffect(() => {
    setLoading(true);
    setError("");
    apiGet(`/api/admin/orders/${id}`)
      .then(setOrder)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingMessage text="Loading the order..." />;
  if (error) return <ErrorMessage what="this order" detail={error} />;

  const itemCount = order.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );
  const customer = order.user;

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <Link to="/admin/orders" className="text-sm text-rose-600 underline">
          ← Orders
        </Link>
        <h1 className="mt-2 text-3xl font-bold">Order #{order.id}</h1>
        <p className="mt-1 text-stone-600">
          Placed {formatDate(order.createdAt)}
        </p>
      </div>

      {/* The same status box the customer sees on their order page. */}
      <OrderStatus
        status={order.status}
        deliveryMethod={order.deliveryMethod}
      />

      <section aria-labelledby="order-customer">
        <h2 id="order-customer" className="mb-2 text-xl font-semibold">
          Customer
        </h2>
        <p>
          {customer.firstName} {customer.lastName}
        </p>
        {/* mailto: and tel: open her email app or phone dialer. */}
        <p>
          <a
            href={`mailto:${customer.email}`}
            className="text-rose-600 underline"
          >
            {customer.email}
          </a>
        </p>
        {customer.phone && (
          <p>
            <a
              href={`tel:${customer.phone}`}
              className="text-rose-600 underline"
            >
              {customer.phone}
            </a>
          </p>
        )}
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
                    Personalization: {item.personalization}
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
          <p>Local pickup. Contact the customer to arrange a time.</p>
        )}
      </section>

      {order.customerNotes && (
        <section aria-labelledby="order-notes">
          <h2 id="order-notes" className="mb-2 text-xl font-semibold">
            Customer's notes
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
          Add shipping (if any) to the invoice.
        </p>
      </div>
    </div>
  );
}

// The "/admin/orders/:id" page (#51): one order, with everything she needs
// to make it and send the invoice: the customer's contact details, the
// items and notes, and the delivery. Loads GET /api/admin/orders/:id.
// App.jsx wraps it in RequireAdmin. The status menu (#52) saves with
// PUT /api/admin/orders/:id/status.

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { apiGet, apiSend } from "../../api.js";
import { formatDate } from "../../formatDate.js";
import { formatPrice } from "../../formatPrice.js";
import { ORDER_STATUSES } from "../../orderStatuses.js";
import ErrorMessage from "../../components/ErrorMessage.jsx";
import FormMessage from "../../components/FormMessage.jsx";
import LoadingMessage from "../../components/LoadingMessage.jsx";
import OrderStatus from "../../components/OrderStatus.jsx";
import { usePageTitle } from "../../usePageTitle.js";

export default function AdminOrderPage() {
  const { id } = useParams();
  usePageTitle(`Admin: Order #${id}`);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // The status menu (#52): what's chosen in it, and how saving went.
  const [newStatus, setNewStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState("");
  const [saveError, setSaveError] = useState("");

  // Runs again whenever the id in the URL changes.
  useEffect(() => {
    setLoading(true);
    setError("");
    setSaved("");
    setSaveError("");
    apiGet(`/api/admin/orders/${id}`)
      .then((loaded) => {
        setOrder(loaded);
        // The menu starts on the order's current status.
        setNewStatus(loaded.status);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSave(event) {
    event.preventDefault();
    // The customer sees "This order was cancelled", so check first.
    if (
      newStatus === "Cancelled" &&
      !window.confirm(`Cancel order #${order.id}? The customer will see it.`)
    ) {
      return;
    }
    setSaved("");
    setSaveError("");
    setSaving(true);
    try {
      const updated = await apiSend(
        `/api/admin/orders/${order.id}/status`,
        "PUT",
        { status: newStatus },
      );
      // Only the status changed, so copy it into the order already shown.
      // The status box above updates right away.
      setOrder({ ...order, status: updated.status });
      setSaved(`Saved. Order #${order.id} is now ${updated.status}.`);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingMessage text="Loading the order..." />;
  if (error) return <ErrorMessage what="this order" detail={error} />;

  const itemCount = order.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );
  const customer = order.user;
  // The last step depends on delivery, so the menu leaves out the other one:
  // a pickup order is never Shipped, a shipped one never Picked Up.
  const isShip = order.deliveryMethod === "ship";
  const statusChoices = ORDER_STATUSES.filter(
    (status) => status !== (isShip ? "Picked Up" : "Shipped"),
  );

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

      <form
        onSubmit={handleSave}
        className="flex flex-wrap items-end gap-3 rounded-lg border border-stone-200 bg-stone-50 p-4"
      >
        <div>
          <label
            htmlFor="new-status"
            className="mb-1 block text-sm font-medium text-stone-700"
          >
            Change status
          </label>
          <select
            id="new-status"
            value={newStatus}
            onChange={(event) => {
              setNewStatus(event.target.value);
              setSaved("");
            }}
            className="rounded border border-stone-300 bg-white px-3 py-2"
          >
            {statusChoices.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
        {/* Nothing to save until a different status is chosen. */}
        <button
          type="submit"
          disabled={saving || newStatus === order.status}
          className="rounded bg-rose-600 px-4 py-2 text-white hover:bg-rose-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        {/* w-full puts the message on its own line under the menu. */}
        <FormMessage kind="success" className="w-full">
          {saved}
        </FormMessage>
        <FormMessage className="w-full">{saveError}</FormMessage>
      </form>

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

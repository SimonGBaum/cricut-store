// The "/admin/orders" page (#51): every customer's orders, newest first,
// with buttons to show only one status. The choice is kept in the URL
// (?status=Received), like the home page's category, so Back and a
// bookmark keep it. Loads GET /api/admin/orders. App.jsx wraps it in
// RequireAdmin. Each order number opens AdminOrderPage.

import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { apiGet } from "../../api.js";
import { formatDate } from "../../formatDate.js";
import { formatPrice } from "../../formatPrice.js";
import { ORDER_STATUSES } from "../../orderStatuses.js";
import CategoryFilter from "../../components/CategoryFilter.jsx";
import ErrorMessage from "../../components/ErrorMessage.jsx";
import LoadingMessage from "../../components/LoadingMessage.jsx";
import { usePageTitle } from "../../usePageTitle.js";

export default function AdminOrdersPage() {
  usePageTitle("Admin: Orders");
  const [searchParams, setSearchParams] = useSearchParams();
  // "" means All.
  const selected = searchParams.get("status") || "";
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Loads again whenever the chosen status changes.
  useEffect(() => {
    // If she clicks two buttons quickly, the first answer could arrive
    // last. The cleanup below marks it stale, so only the newest counts.
    let isCurrent = true;
    setLoading(true);
    setError("");
    // encodeURIComponent turns the space in "In Progress" into %20.
    const query = selected ? `?status=${encodeURIComponent(selected)}` : "";
    apiGet(`/api/admin/orders${query}`)
      .then((list) => isCurrent && setOrders(list))
      .catch((err) => isCurrent && setError(err.message))
      .finally(() => isCurrent && setLoading(false));
    return () => {
      isCurrent = false;
    };
  }, [selected]);

  function chooseStatus(status) {
    setSearchParams(status ? { status } : {});
  }

  // What goes under the buttons: one of four things.
  let content;
  if (loading) {
    content = <LoadingMessage text="Loading orders..." />;
  } else if (error) {
    content = <ErrorMessage what="the orders" detail={error} />;
  } else if (orders.length === 0) {
    content = (
      <p className="text-stone-600">
        {selected ? `No orders are ${selected} right now.` : "No orders yet."}
      </p>
    );
  } else {
    content = (
      // overflow-x-auto: on a phone the table scrolls sideways.
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b border-stone-300 text-sm text-stone-500">
            <tr>
              <th scope="col" className="py-2 pr-4">
                Order
              </th>
              <th scope="col" className="py-2 pr-4">
                Placed
              </th>
              <th scope="col" className="py-2 pr-4">
                Customer
              </th>
              <th scope="col" className="py-2 pr-4">
                Items
              </th>
              <th scope="col" className="py-2 pr-4">
                Delivery
              </th>
              <th scope="col" className="py-2 pr-4 text-right">
                Total
              </th>
              <th scope="col" className="py-2">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="py-2 pr-4">
                  <Link
                    to={`/admin/orders/${order.id}`}
                    className="font-medium text-rose-600 underline"
                  >
                    #{order.id}
                  </Link>
                </td>
                <td className="py-2 pr-4">{formatDate(order.createdAt)}</td>
                <td className="py-2 pr-4">
                  {order.user.firstName} {order.user.lastName}
                  <span className="block text-sm text-stone-500">
                    {order.user.email}
                  </span>
                </td>
                <td className="py-2 pr-4">{order.itemCount}</td>
                <td className="py-2 pr-4">
                  {order.deliveryMethod === "ship" ? "Ship" : "Pickup"}
                </td>
                <td className="py-2 pr-4 text-right">
                  {formatPrice(order.totalCents)}
                </td>
                <td className="py-2">
                  <span className="rounded-full bg-rose-50 px-2 py-0.5 text-sm font-medium whitespace-nowrap text-rose-700">
                    {order.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div>
      <Link to="/admin" className="text-sm text-rose-600 underline">
        ← Shop admin
      </Link>
      <h1 className="mt-2 mb-4 text-3xl font-bold">Orders</h1>
      {/* CategoryFilter works for any list of choices: "All" plus each
          status. */}
      <CategoryFilter
        categories={ORDER_STATUSES}
        selected={selected}
        onSelect={chooseStatus}
      />
      {content}
    </div>
  );
}

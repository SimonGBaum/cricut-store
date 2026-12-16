// The "/cart" page (#33): every line in the cart (each a CartLine with its
// quantity box and Remove button), then the subtotal and a Checkout link.
// When it opens, it also checks the cart against the shop (#35). Lines whose
// product was hidden or removed are marked "No longer available" and left out
// of the subtotal, and changed prices are updated, with a notice.

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { apiGet } from "../api.js";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../formatPrice.js";
import CartLine from "../components/CartLine.jsx";
import FormMessage from "../components/FormMessage.jsx";
import { usePageTitle } from "../usePageTitle.js";

export default function CartPage() {
  usePageTitle("Your cart");
  const { items, syncPrices } = useCart();
  // The ids of every product the shop still sells. null until the check
  // answers (or if it fails); while null, every line counts as available.
  const [activeIds, setActiveIds] = useState(null);
  const [pricesChanged, setPricesChanged] = useState(false);
  const [checkFailed, setCheckFailed] = useState(false);

  // Runs once, when the page opens ([] = no dependencies to watch).
  // GET /api/products only returns active products, so any cart product
  // missing from the list was hidden or deleted.
  useEffect(() => {
    apiGet("/api/products")
      .then((products) => {
        setActiveIds(new Set(products.map((product) => product.id)));
        if (syncPrices(products)) setPricesChanged(true);
      })
      .catch(() => setCheckFailed(true));
  }, []);

  function isAvailable(item) {
    return activeIds === null || activeIds.has(item.productId);
  }

  // Only lines that can still be bought count toward the totals.
  const availableItems = items.filter(isAvailable);
  const hasUnavailable = availableItems.length < items.length;
  const itemCount = availableItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );
  const subtotalCents = availableItems.reduce(
    (total, item) => total + item.priceCents * item.quantity,
    0,
  );

  // An empty cart gets a friendly message instead of an empty list.
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="mb-4 text-3xl font-bold">Your Cart</h1>
        <p className="text-stone-600">Your cart is empty.</p>
        <Link
          to="/"
          className="mt-4 inline-block rounded bg-rose-600 px-4 py-2 text-white hover:bg-rose-700"
        >
          Browse the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-3xl font-bold">Your Cart</h1>

      <FormMessage kind="success" className="mb-4">
        {pricesChanged &&
          "Prices updated: some prices changed since you added these items. The totals below use the current prices."}
      </FormMessage>
      {checkFailed && (
        <p className="mb-4 text-sm text-stone-500">
          We couldn't check for price or availability changes right now. They'll
          be checked again at checkout.
        </p>
      )}

      {/* key={item.lineId}: React needs a unique, stable key for each item
          in a list, so it knows which line is which when one is removed. */}
      <ul className="divide-y divide-stone-200 border-y border-stone-200">
        {items.map((item) => (
          <CartLine
            key={item.lineId}
            item={item}
            unavailable={!isAvailable(item)}
          />
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="text-lg">
          Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"}):{" "}
          <span className="font-semibold">{formatPrice(subtotalCents)}</span>
        </p>
        {hasUnavailable ? (
          <p className="text-right text-sm text-red-700">
            Remove the items that are no longer available to check out.
          </p>
        ) : (
          <Link
            to="/checkout"
            className="rounded bg-rose-600 px-4 py-2 text-white hover:bg-rose-700"
          >
            Checkout
          </Link>
        )}
      </div>

      <Link to="/" className="mt-4 inline-block text-rose-600 underline">
        Continue shopping
      </Link>
    </div>
  );
}

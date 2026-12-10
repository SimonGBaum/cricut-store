// The "/cart" page (#33): every line in the cart (each a CartLine with its
// quantity box and Remove button), then the subtotal and a Checkout link.
// The cart lives in CartContext (saved in localStorage), so this page doesn't
// fetch anything. #35 will add a check for products removed from the shop.

import { Link } from "react-router";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../formatPrice.js";
import CartLine from "../components/CartLine.jsx";

export default function CartPage() {
  const { items, itemCount, subtotalCents } = useCart();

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

      {/* key={item.lineId}: React needs a unique, stable key for each item
          in a list, so it knows which line is which when one is removed. */}
      <ul className="divide-y divide-stone-200 border-y border-stone-200">
        {items.map((item) => (
          <CartLine key={item.lineId} item={item} />
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-between">
        <p className="text-lg">
          Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"}):{" "}
          <span className="font-semibold">{formatPrice(subtotalCents)}</span>
        </p>
        <Link
          to="/checkout"
          className="rounded bg-rose-600 px-4 py-2 text-white hover:bg-rose-700"
        >
          Checkout
        </Link>
      </div>

      <Link to="/" className="mt-4 inline-block text-rose-600 underline">
        Continue shopping
      </Link>
    </div>
  );
}

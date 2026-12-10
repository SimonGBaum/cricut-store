// Shares the shopping cart with every component. Provided in main.jsx;
// read with useCart() (NavBar uses itemCount for the cart badge).
//
// Each cart line looks like:
//    { lineId, productId, name, priceCents, imageUrl, quantity, personalization }
// lineId is "productId|personalization", so the same product with the same
// note adds up on one line, and a different note gets its own line.
// Name, price, and image are copied in for display. The server re-checks
// prices at checkout.

import { createContext, useContext, useState } from "react";

const CartContext = createContext(null);

// Quantities are always whole numbers from 1 to 99.
const MAX_QUANTITY = 99;

// Turns anything (a number, "3", "", "abc") into a whole number from 1 to 99.
function clampQuantity(quantity) {
  const whole = Math.floor(Number(quantity));
  if (!Number.isFinite(whole) || whole < 1) return 1;
  return Math.min(whole, MAX_QUANTITY);
}

export function CartProvider({ children }) {
  // TODO (Phase 4): save to localStorage and load it on start (#30).
  const [items, setItems] = useState([]);

  // Adds a product. If the same product with the same note is already in
  // the cart, adds to that line's quantity instead.
  function addItem(product, quantity = 1, personalization = "") {
    const lineId = `${product.id}|${personalization}`;
    const amount = clampQuantity(quantity);

    setItems((current) => {
      const existing = current.find((item) => item.lineId === lineId);
      if (existing) {
        return current.map((item) =>
          item.lineId === lineId
            ? { ...item, quantity: clampQuantity(item.quantity + amount) }
            : item,
        );
      }
      return [
        ...current,
        {
          lineId,
          productId: product.id,
          name: product.name,
          priceCents: product.priceCents,
          imageUrl: product.imageUrl,
          quantity: amount,
          personalization,
        },
      ];
    });
  }

  function removeItem(lineId) {
    setItems((current) => current.filter((item) => item.lineId !== lineId));
  }

  function changeQuantity(lineId, quantity) {
    const amount = clampQuantity(quantity);
    setItems((current) =>
      current.map((item) =>
        item.lineId === lineId ? { ...item, quantity: amount } : item,
      ),
    );
  }

  function clearCart() {
    setItems([]);
  }

  // Worked out from items on every render, so they can never be out of date.
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotalCents = items.reduce(
    (total, item) => total + item.priceCents * item.quantity,
    0,
  );

  const value = {
    items,
    itemCount,
    subtotalCents,
    addItem,
    removeItem,
    changeQuantity,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}

// Shares the shopping cart with every component. Provided in main.jsx;
// read with useCart() (NavBar uses itemCount for the cart badge).
//
// Each cart line looks like:
//    { lineId, productId, name, priceCents, imageUrl, quantity, personalization }
// lineId is "productId|personalization", so the same product with the same
// note adds up on one line, and a different note gets its own line.
// Name, price, and image are copied in for display. The server re-checks
// prices at checkout.
// The cart is saved in localStorage (key "cart"), so it survives a refresh.

import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);

// Quantities are always whole numbers from 1 to 99.
const MAX_QUANTITY = 99;

// Turns anything (a number, "3", "", "abc") into a whole number from 1 to 99.
export function clampQuantity(quantity) {
  const whole = Math.floor(Number(quantity));
  if (!Number.isFinite(whole) || whole < 1) return 1;
  return Math.min(whole, MAX_QUANTITY);
}

// The localStorage key the cart is saved under.
const STORAGE_KEY = "cart";

// True if a saved line has every field the cart needs, with the right types.
// localStorage can be edited by hand in devtools, or left over from an older
// version of the site, so don't trust it.
function isValidLine(line) {
  return (
    line !== null &&
    typeof line === "object" &&
    typeof line.lineId === "string" &&
    Number.isInteger(line.productId) &&
    typeof line.name === "string" &&
    Number.isInteger(line.priceCents) &&
    typeof line.imageUrl === "string" &&
    Number.isInteger(line.quantity) &&
    typeof line.personalization === "string"
  );
}

// Reads the saved cart. Anything missing or broken gives an empty cart
// instead of crashing the whole site.
function loadCart() {
  try {
    // getItem gives null if nothing is saved, and JSON.parse(null) is null.
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(saved)) return [];
    return saved
      .filter(isValidLine)
      .map((line) => ({ ...line, quantity: clampQuantity(line.quantity) }));
  } catch {
    // Not valid JSON (e.g. "{oops"), or storage is blocked.
    return [];
  }
}

export function CartProvider({ children }) {
  // Loads the saved cart once, on the first render. Passing the function
  // itself (loadCart, not loadCart()) means it isn't re-read on every render.
  const [items, setItems] = useState(loadCart);

  // Saves the cart whenever it changes.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage is full or blocked (some private browsing modes). The cart
      // still works for this visit; it just won't survive a refresh.
    }
  }, [items]);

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
          imageUrl: product.thumbUrl, // the small size, from the products API (#86)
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

  // Updates every line's price to the shop's current price (#35).
  // products is the list from GET /api/products. Lines whose product isn't
  // in the list are left alone; CartPage marks them "No longer available".
  // Returns true if any price changed, so the page can say so.
  function syncPrices(products) {
    // A Map finds a product by id directly, instead of searching the whole
    // list for every line.
    const byId = new Map(products.map((product) => [product.id, product]));
    const priceChanged = (item) => {
      const product = byId.get(item.productId);
      return product !== undefined && product.priceCents !== item.priceCents;
    };

    if (!items.some(priceChanged)) return false;

    setItems((current) =>
      current.map((item) =>
        priceChanged(item)
          ? { ...item, priceCents: byId.get(item.productId).priceCents }
          : item,
      ),
    );
    return true;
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
    syncPrices,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}

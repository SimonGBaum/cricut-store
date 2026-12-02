// Shares the shopping cart with every component. Provided in main.jsx;
// read with useCart() (NavBar uses it for the cart count badge).
// Phase 0 stub: the cart is always empty. Phase 4 fills this in.

import { createContext, useContext } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // TODO (Phase 4): keep items in useState, save them to localStorage,
  // and add addItem, removeItem, changeQuantity, and clearCart.
  const items = [];
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  return <CartContext.Provider value={{ items, itemCount }}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}

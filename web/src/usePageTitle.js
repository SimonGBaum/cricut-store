// Sets the browser tab's text for the page that calls it (#56):
// usePageTitle("Gallery") gives "Gallery | Cricut Craft Shop", and
// usePageTitle() with no text gives just the shop name (the home page).
// Call it near the top of the page, before any early `return`: React needs
// every hook to run on every render, in the same order.

import { useEffect } from "react";
import { SHOP_NAME } from "./shop.js";

export function usePageTitle(text) {
  // Runs after each render where the text changed, e.g. once a product loads.
  useEffect(() => {
    document.title = text ? `${text} | ${SHOP_NAME}` : SHOP_NAME;
  }, [text]);
}

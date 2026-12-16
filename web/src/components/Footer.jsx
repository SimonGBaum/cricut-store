// The simple footer at the bottom of every page. Shown by Layout.jsx.

import { SHOP_NAME } from "../shop.js";

export default function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-white py-6 text-center text-sm text-stone-500">
      © {new Date().getFullYear()} {SHOP_NAME}. Handmade with care.
    </footer>
  );
}

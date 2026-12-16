// The footer at the bottom of every page. Shown by Layout.jsx.
// Links to the About and FAQ & policies pages (#54), then the copyright line.

import { Link } from "react-router";
import { SHOP_NAME } from "../shop.js";

export default function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-white py-6 text-center text-sm text-stone-500">
      {/* aria-label tells screen readers this is a different nav from the top bar. */}
      <nav aria-label="Footer" className="mb-2 flex justify-center gap-4">
        <Link to="/about" className="text-stone-600 hover:text-rose-600">
          About
        </Link>
        <Link to="/faq" className="text-stone-600 hover:text-rose-600">
          FAQ & policies
        </Link>
      </nav>
      <p>
        © {new Date().getFullYear()} {SHOP_NAME}. Handmade with care.
      </p>
    </footer>
  );
}

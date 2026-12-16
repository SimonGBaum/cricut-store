// The top navigation bar, shown on every page by Layout.jsx.
// Reads the user from AuthContext (to show Login, or Profile + Logout, plus
// Admin for the shop owner, once GET /api/auth/me has answered) and the cart
// count from CartContext.
// Includes the SearchBar. On phones, everything but the shop name folds behind
// a Menu button (#55); Escape closes it again (#57).

import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import SearchBar from "./SearchBar.jsx";
import { SHOP_NAME } from "../shop.js";

const linkClass = "text-stone-700 hover:text-rose-600";

export default function NavBar() {
  const { user, loading, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  // true while the phone menu is open (#55). Wider screens ignore it.
  const [menuOpen, setMenuOpen] = useState(false);
  // The Menu button, so Escape can put focus back on it (#57).
  const menuButtonRef = useRef(null);
  // location.key changes on every navigation, even to the page you're already
  // on (Logout from "/"), so the menu closes after any link, search or logout.
  const location = useLocation();
  useEffect(() => {
    setMenuOpen(false);
  }, [location.key]);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  // Escape closes the open phone menu and puts focus back on the Menu
  // button (#57). It hears keys pressed while focus is inside the nav.
  function handleKeyDown(event) {
    if (event.key === "Escape" && menuOpen) {
      setMenuOpen(false);
      menuButtonRef.current.focus();
    }
  }

  // What screen readers hear after "Cart": ", empty", ", 1 item" or
  // ", 3 items". It's sr-only text inside the link (#57), not an aria-label,
  // so the link's name still contains everything it shows.
  const cartCount =
    itemCount === 0
      ? ", empty"
      : `, ${itemCount} ${itemCount === 1 ? "item" : "items"}`;

  return (
    <header className="border-b border-stone-200 bg-white">
      <nav
        onKeyDown={handleKeyDown}
        className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4"
      >
        <Link to="/" className="text-xl font-bold text-rose-600">
          {SHOP_NAME}
        </Link>

        {/* Phones only (md:hidden): opens and closes the links below. */}
        <button
          type="button"
          ref={menuButtonRef}
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="nav-menu"
          className="rounded border border-stone-300 px-3 py-1.5 text-stone-700 hover:text-rose-600 md:hidden"
        >
          {menuOpen ? "Close" : "Menu"}
          {/* The cart count, since the Cart link is hidden while the menu is closed.
              aria-hidden: screen readers hear the count from the Cart link instead. */}
          {itemCount > 0 && (
            <span
              aria-hidden="true"
              className="ml-2 rounded-full bg-rose-600 px-2 py-0.5 text-xs text-white"
            >
              {itemCount}
            </span>
          )}
        </button>

        {/* Everything else. Phones: hidden until Menu is tapped, then one link
            per line. md and up: always shown in a row, as before. */}
        <div
          id="nav-menu"
          className={`${menuOpen ? "flex" : "hidden"} w-full flex-col gap-3 md:flex md:w-auto md:flex-1 md:flex-row md:flex-wrap md:items-center md:gap-x-6`}
        >
          <Link to="/" className={linkClass}>
            Home
          </Link>
          <Link to="/gallery" className={linkClass}>
            Gallery
          </Link>
          <Link to="/about" className={linkClass}>
            About
          </Link>

          <SearchBar />

          {/* The badge only shows when something is in the cart. It's
              aria-hidden, and screen readers hear the sr-only text instead:
              "Cart, 3 items", not "Cart 3" (#34, #57). */}
          <Link to="/cart" className={linkClass}>
            Cart
            {itemCount > 0 && (
              <span
                aria-hidden="true"
                className="ml-1 rounded-full bg-rose-600 px-2 py-0.5 text-xs text-white"
              >
                {itemCount}
              </span>
            )}
            <span className="sr-only">{cartCount}</span>
          </Link>
          <Link to="/checkout" className={linkClass}>
            Checkout
          </Link>
          {/* Until /me answers (a moment after every page load) we don't know
              who's logged in, so show neither choice. Otherwise a logged-in
              customer would see "Login" flash before Profile/Logout appears. */}
          {!loading &&
            (user ? (
              <>
                {/* Only the shop owner sees this (#46). The server checks too. */}
                {user.role === "admin" && (
                  <Link to="/admin" className={linkClass}>
                    Admin
                  </Link>
                )}
                <Link to="/profile" className={linkClass}>
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`${linkClass} text-left`}
                >
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className={linkClass}>
                Login
              </Link>
            ))}
        </div>
      </nav>
    </header>
  );
}

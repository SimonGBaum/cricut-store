// The top navigation bar, shown on every page by Layout.jsx.
// Reads the user from AuthContext (to show Login, or Profile + Logout, once
// GET /api/auth/me has answered) and the cart count from CartContext.
// Includes the SearchBar.

import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import SearchBar from "./SearchBar.jsx";

const linkClass = "text-stone-700 hover:text-rose-600";

export default function NavBar() {
  const { user, loading, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  // TODO (Phase 7): collapse these links behind a "Menu" button on small screens.
  return (
    <header className="border-b border-stone-200 bg-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4">
        <Link to="/" className="text-xl font-bold text-rose-600">
          Cricut Craft Shop
        </Link>

        <Link to="/" className={linkClass}>
          Home
        </Link>
        <Link to="/about" className={linkClass}>
          About
        </Link>

        <SearchBar />

        <Link to="/cart" className={linkClass}>
          Cart
          <span className="ml-1 rounded-full bg-rose-600 px-2 py-0.5 text-xs text-white">
            {itemCount}
          </span>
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
              <Link to="/profile" className={linkClass}>
                Profile
              </Link>
              <button type="button" onClick={handleLogout} className={linkClass}>
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className={linkClass}>
              Login
            </Link>
          ))}
      </nav>
    </header>
  );
}

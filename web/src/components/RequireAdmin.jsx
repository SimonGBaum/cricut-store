// Guards the shop owner's pages (/admin/...), #46. App.jsx uses it as a
// parent route around them, the same way as RequireLogin:
// - logged out: sent to /login, and LoginPage brings them back afterward.
// - logged in but not admin: a short "shop owner only" message.
// - an admin: the page that matched, drawn where <Outlet /> is.
//
// This only decides what the browser shows. The real protection is on the
// server: every /api/admin route sits behind requireAdmin (#45).

import { Link, Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import LoadingMessage from "./LoadingMessage.jsx";

export default function RequireAdmin() {
  const { user, loading } = useAuth();
  const location = useLocation();

  // /me hasn't answered yet, so we don't know who's logged in. Wait.
  if (loading) {
    return <LoadingMessage text="Checking your login..." />;
  }

  // Logged out: the same as RequireLogin.
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  // Logged in as a customer. Sending them to /login wouldn't help (they're
  // already logged in), so say so instead.
  if (user.role !== "admin") {
    return (
      <div className="mx-auto max-w-md text-center">
        <h1 className="mb-2 text-2xl font-bold">Shop owner only</h1>
        <p className="mb-4 text-stone-600">
          This page is for the shop owner only.
        </p>
        <Link to="/" className="font-medium text-rose-600 underline">
          Back to the shop
        </Link>
      </div>
    );
  }
  return <Outlet />;
}

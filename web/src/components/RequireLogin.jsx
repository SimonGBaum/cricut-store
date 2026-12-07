// Guards the pages only logged-in customers may open (/profile, /checkout,
// /orders/:id). App.jsx uses it as a parent route around them, the same way
// Layout wraps every page. If someone is logged in, the matching page is drawn
// where <Outlet /> is. If not, they're sent to /login, and LoginPage sends them
// back here afterward.
//
// This only decides what the browser shows. The real protection is on the
// server: API routes for profiles and orders will use requireLogin (#22), so
// the data stays locked even if someone gets past this page.

import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import LoadingMessage from "./LoadingMessage.jsx";

export default function RequireLogin() {
  const { user, loading } = useAuth();
  const location = useLocation();

  // /me hasn't answered yet, so we don't know who's logged in. Wait instead of
  // guessing, or a logged-in customer who refreshes /profile would be sent
  // to /login.
  if (loading) {
    return <LoadingMessage text="Checking your login..." />;
  }

  if (!user) {
    // <Navigate> changes the URL as soon as it's drawn.
    // - state.from is the page they wanted (with any ?query), which LoginPage
    //   and RegisterPage read to send them back after success.
    // - replace swaps this page out of the history, so the Back button doesn't
    //   land here and bounce them to /login again.
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  // Logged in: draw the page that matched (ProfilePage, CheckoutPage...).
  return <Outlet />;
}

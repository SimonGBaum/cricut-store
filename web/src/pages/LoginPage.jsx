// The login page ("/login"): an email + password form. On submit it calls
// login() from AuthContext, which posts to /api/auth/login. On success it goes
// to the page that sent the customer here (RequireLogin, #21, will pass it in
// location.state.from), or to the home page.

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import FormField from "../components/FormField.jsx";
import { usePageTitle } from "../usePageTitle.js";

export default function LoginPage() {
  usePageTitle("Log in");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Where to go after logging in. RequireLogin (#21) will send customers here
  // with the page they wanted (like "/checkout") in location.state.from.
  // Arriving any other way, there's no state, so it's the home page.
  const from = location.state?.from || "/";

  // Controlled inputs: what's typed lives in state (see the Glossary).
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // The message to show when login fails, or "" for none.
  const [error, setError] = useState("");
  // True while waiting for the server, so the button can't be clicked twice.
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    // Stop the browser from reloading the page, which is what forms do by default.
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      // replace: true swaps /login out of the browser history, so the Back
      // button doesn't bring the customer back to this form.
      navigate(from, { replace: true });
    } catch (err) {
      // The server's own message, like "Email or password is incorrect."
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-6 text-3xl font-bold">Log In</h1>

      {/* noValidate turns off the browser's pop-up checks, so every message
          comes from one place: the server. */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <FormField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        {/* role="alert" makes screen readers read the message out right away. */}
        {error && (
          <p
            role="alert"
            className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded bg-rose-600 px-4 py-2 text-white hover:bg-rose-700 disabled:opacity-50"
        >
          {submitting ? "Logging in..." : "Log In"}
        </button>
      </form>

      {/* {" "} keeps the space before the link (JSX drops spaces at line
          ends). state={location.state} passes `from` along, so signing up
          instead also returns to the page the customer wanted. */}
      <p className="mt-6 text-center text-sm text-stone-600">
        New here?{" "}
        <Link
          to="/register"
          state={location.state}
          className="text-rose-600 underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

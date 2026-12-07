// The sign-up page ("/register"): first name, last name, email, password, and
// "confirm password". It checks the form here first so mistakes show up
// instantly, then calls register() from AuthContext, which creates the account
// and logs straight in. Afterward it goes where LoginPage would: back to
// location.state.from, or home.

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import FormField from "../components/FormField.jsx";

// The same loose email check the server uses (api/src/routes/auth.js).
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns the first problem with the form as a message, or "" if it looks OK.
// These copy the server's rules and messages, so customers see them without
// waiting on a request. The server still checks everything itself, because
// anyone can send requests to the API without using this page.
function findProblem(form) {
  if (!form.firstName.trim() || !form.lastName.trim()) {
    return "First and last name are required.";
  }
  if (!EMAIL_PATTERN.test(form.email.trim())) {
    return "Please enter a valid email address.";
  }
  if (form.password.length < 8) {
    return "Password must be at least 8 characters.";
  }
  if (form.password.length > 72) {
    return "Password must be 72 characters or fewer.";
  }
  // Only the browser knows about "confirm password". It's never sent.
  if (form.password !== form.confirmPassword) {
    return "The two passwords don't match.";
  }
  return "";
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Same as LoginPage: return to the page the customer wanted, or home.
  const from = location.state?.from || "/";

  // Five boxes, so they share one state object instead of five useStates.
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // One change handler for every box. Each <input> has a `name` matching a
  // key in `form`, so [event.target.name] picks which key to update.
  // ...form copies the other keys unchanged.
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    // Catch simple mistakes before bothering the server.
    const problem = findProblem(form);
    if (problem) {
      setError(problem);
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      // register() only sends email, password, firstName, and lastName, so
      // confirmPassword never leaves the browser.
      await register(form);
      navigate(from, { replace: true });
    } catch (err) {
      // The server's message, like "An account with that email already exists."
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-6 text-3xl font-bold">Create an Account</h1>

      {/* noValidate: our findProblem() messages replace the browser's pop-ups. */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* First and last name side by side. */}
        <div className="grid grid-cols-2 gap-4">
          <FormField
            id="firstName"
            name="firstName"
            label="First name"
            autoComplete="given-name"
            value={form.firstName}
            onChange={handleChange}
          />
          <FormField
            id="lastName"
            name="lastName"
            label="Last name"
            autoComplete="family-name"
            value={form.lastName}
            onChange={handleChange}
          />
        </div>
        <FormField
          id="email"
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
        />
        {/* "new-password" tells password managers to offer a strong one. */}
        <FormField
          id="password"
          name="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="8 to 72 characters."
          value={form.password}
          onChange={handleChange}
        />
        <FormField
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
        />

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
          {submitting ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-600">
        Already have an account?{" "}
        <Link to="/login" state={location.state} className="text-rose-600 underline">
          Log in
        </Link>
      </p>
    </div>
  );
}

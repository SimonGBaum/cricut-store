// The "change email" form on the profile page (#26): a new email plus the
// current password. Sends PUT /api/users/me/email, then passes the updated
// profile back with onSaved(). Cancel throws it away with onCancel().

import { useState } from "react";
import { apiSend } from "../api.js";
import { EMAIL_PATTERN } from "../validation.js";
import FormField from "./FormField.jsx";

// Returns the first problem with the form as a message, or "" if it looks OK.
// Same rules and messages as the server, plus one the server doesn't need.
function findProblem(form, currentEmail) {
  // Clean it up the same way the server will before comparing.
  const email = form.email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email)) {
    return "Please enter a valid email address.";
  }
  // The server allows this (nothing changes), but it's almost certainly
  // a mistake, so say so.
  if (email === currentEmail) {
    return "That's already your email.";
  }
  if (!form.currentPassword) {
    return "Please enter your current password.";
  }
  return "";
}

export default function EmailForm({ currentEmail, onSaved, onCancel }) {
  // Starts empty: the current email shows in the hint instead.
  const [form, setForm] = useState({ email: "", currentPassword: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const problem = findProblem(form, currentEmail);
    if (problem) {
      setError(problem);
      return;
    }

    setError("");
    setSaving(true);
    try {
      const updated = await apiSend("/api/users/me/email", "PUT", form);
      onSaved(updated);
    } catch (err) {
      // The server's message, like "Your current password is incorrect."
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-lg border border-stone-200 p-6"
    >
      {/* id="newEmail" (not "email") so it can't clash with another box on
          the page. `name` still matches the key in `form`. */}
      <FormField
        id="newEmail"
        name="email"
        label="New email"
        type="email"
        autoComplete="email"
        hint={`Currently ${currentEmail}. You'll log in with the new one.`}
        value={form.email}
        onChange={handleChange}
      />
      {/* "current-password" lets password managers fill it in. */}
      <FormField
        id="emailCurrentPassword"
        name="currentPassword"
        label="Current password"
        type="password"
        autoComplete="current-password"
        hint="To make sure it's really you."
        value={form.currentPassword}
        onChange={handleChange}
      />

      {/* TODO (Phase 3): friendlier success and error messages (#28). */}
      {error && (
        <p
          role="alert"
          className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded bg-rose-600 px-4 py-2 text-white hover:bg-rose-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save email"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded border border-stone-300 px-4 py-2 hover:bg-stone-50 disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

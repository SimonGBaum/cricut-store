// The "change password" form on the profile page (#27): the current
// password, a new one, and the new one again. Sends PUT
// /api/users/me/password, then calls onSaved(). Cancel calls onCancel().

import { useState } from "react";
import { apiSend } from "../api.js";
import { passwordProblem } from "../validation.js";
import FormField from "./FormField.jsx";

// Returns the first problem with the form as a message, or "" if it looks OK.
function findProblem(form) {
  if (!form.currentPassword) {
    return "Please enter your current password.";
  }
  const problem = passwordProblem(form.newPassword);
  if (problem) {
    return problem;
  }
  // The server would allow this, but it's almost certainly a mistake.
  if (form.newPassword === form.currentPassword) {
    return "Your new password must be different from the current one.";
  }
  // Only the browser knows about "confirm". It's never sent.
  if (form.newPassword !== form.confirmPassword) {
    return "The two new passwords don't match.";
  }
  return "";
}

export default function PasswordForm({ onSaved, onCancel }) {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const problem = findProblem(form);
    if (problem) {
      setError(problem);
      return;
    }

    setError("");
    setSaving(true);
    try {
      // Send only what the server needs, not confirmPassword.
      await apiSend("/api/users/me/password", "PUT", {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      onSaved();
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
      {/* "current-password" lets password managers fill it in. */}
      <FormField
        id="passwordCurrent"
        name="currentPassword"
        label="Current password"
        type="password"
        autoComplete="current-password"
        value={form.currentPassword}
        onChange={handleChange}
      />
      {/* "new-password" tells password managers to offer a strong one. */}
      <FormField
        id="passwordNew"
        name="newPassword"
        label="New password"
        type="password"
        autoComplete="new-password"
        hint="8 to 72 characters."
        value={form.newPassword}
        onChange={handleChange}
      />
      <FormField
        id="passwordConfirm"
        name="confirmPassword"
        label="New password again"
        type="password"
        autoComplete="new-password"
        value={form.confirmPassword}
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
          {saving ? "Saving..." : "Save password"}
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

// The edit form on the profile page (#25): name, phone, and address.
// ProfilePage shows it when "Edit" is clicked. Saving sends
// PUT /api/users/me, then passes the updated profile back with onSaved().
// Cancel throws the changes away with onCancel().
// Email (#26) and password (#27) get their own forms.

import { useState } from "react";
import { apiSend } from "../api.js";
import FormField from "./FormField.jsx";

// The database stores an empty optional field as null, but a text box needs
// a string. (Given null, React treats the box as "uncontrolled" and warns.)
function toFormValues(profile) {
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    phone: profile.phone ?? "",
    street: profile.street ?? "",
    city: profile.city ?? "",
    state: profile.state ?? "",
    zip: profile.zip ?? "",
  };
}

export default function ProfileForm({ profile, onSaved, onCancel }) {
  // Starts as a copy of the current info, so the boxes are pre-filled.
  const [form, setForm] = useState(toFormValues(profile));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Same one-handler-for-every-box trick as RegisterPage.
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    // Same rule and message as the server, so the mistake shows instantly.
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError("First and last name are required.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      const updated = await apiSend("/api/users/me", "PUT", form);
      onSaved(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    // noValidate: our message replaces the browser's pop-ups, same as RegisterPage.
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-lg border border-stone-200 p-6"
    >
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
      {/* type="tel" brings up the number pad on phones. */}
      <FormField
        id="phone"
        name="phone"
        label="Phone (optional)"
        type="tel"
        autoComplete="tel"
        value={form.phone}
        onChange={handleChange}
      />
      <FormField
        id="street"
        name="street"
        label="Street address (optional)"
        autoComplete="street-address"
        value={form.street}
        onChange={handleChange}
      />
      {/* City, state, and ZIP share a row on wider screens and stack on
          narrow ones. City takes 2 of the 4 columns. */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="sm:col-span-2">
          <FormField
            id="city"
            name="city"
            label="City"
            autoComplete="address-level2"
            value={form.city}
            onChange={handleChange}
          />
        </div>
        <FormField
          id="state"
          name="state"
          label="State"
          autoComplete="address-level1"
          value={form.state}
          onChange={handleChange}
        />
        <FormField
          id="zip"
          name="zip"
          label="ZIP"
          autoComplete="postal-code"
          value={form.zip}
          onChange={handleChange}
        />
      </div>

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
          {saving ? "Saving..." : "Save"}
        </button>
        {/* type="button" so clicking Cancel doesn't submit the form. */}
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

// One photo on the photo library page (#87): its thumbnail, a form for its
// labels (title, description, category, order) with Save, and Hide/Show,
// Replace and Delete. Each card keeps its own form and messages, and tells
// the page what changed: onChange(photo) with the saved photo, or
// onDelete(id) once it's gone. The category box suggests from the page's
// <datalist id="photo-categories">.

import { useState } from "react";
import { apiSend, apiUpload } from "../api.js";
import FormField from "./FormField.jsx";
import FormMessage from "./FormMessage.jsx";

// The same limits as the server (api/src/routes/adminPhotos.js).
const MAX_TITLE_LENGTH = 80;
const MAX_ALT_TEXT_LENGTH = 250;
const MAX_CATEGORY_LENGTH = 40;

// Fills the form from a saved photo. Text boxes need strings, so no
// category becomes "" and the order 0 becomes "0".
function toFormValues(photo) {
  return {
    title: photo.title,
    altText: photo.altText,
    category: photo.category ?? "",
    sortOrder: String(photo.sortOrder),
  };
}

export default function PhotoCard({ photo, onChange, onDelete }) {
  const [form, setForm] = useState(() => toFormValues(photo));
  // What the card is doing ("save", "active", "replace" or "delete"), or ""
  // when nothing. Every button waits while it's busy.
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Ids must be unique on the page, and every card has a "title" box, so
  // each id ends with the photo's id: "title-12".
  const idFor = (name) => `${name}-${photo.id}`;

  function handleInput(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  }

  // Every action works the same way: clear the old messages, mark the card
  // busy, then show what `action` returns (a success message) or its error.
  async function run(kind, action) {
    setMessage("");
    setError("");
    setBusy(kind);
    try {
      setMessage(await action());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  function handleSave(event) {
    event.preventDefault();
    // The same checks and messages as the server, so mistakes show instantly.
    let problem = "";
    if (!form.title.trim()) problem = "Please enter a title.";
    else if (!form.altText.trim()) problem = "Please describe the photo.";
    // An optional minus, then digits only: "3" and "-1", not "1.5" or "".
    else if (!/^-?\d+$/.test(form.sortOrder.trim())) {
      problem = "The order must be a whole number, like 0, 5 or -1.";
    }
    if (problem) {
      setMessage("");
      setError(problem);
      return;
    }

    run("save", async () => {
      const saved = await apiSend(`/api/admin/photos/${photo.id}`, "PUT", {
        title: form.title,
        altText: form.altText,
        category: form.category,
        sortOrder: Number(form.sortOrder),
      });
      // Shows what the server kept (e.g. without extra spaces).
      setForm(toFormValues(saved));
      onChange(saved);
      return "Saved.";
    });
  }

  function toggleActive() {
    run("active", async () => {
      const saved = await apiSend(
        `/api/admin/photos/${photo.id}/active`,
        "PUT",
        { isActive: !photo.isActive },
      );
      onChange(saved);
      return saved.isActive
        ? "Back in the gallery."
        : "Hidden from the gallery.";
    });
  }

  function handleReplace(event) {
    const file = event.target.files[0];
    // Empties the file box, so the same photo can be chosen again later.
    event.target.value = "";
    if (!file) return;

    run("replace", async () => {
      const formData = new FormData();
      formData.append("photo", file);
      const saved = await apiUpload(
        `/api/admin/photos/${photo.id}/replace`,
        formData,
      );
      onChange(saved);
      return "Photo replaced.";
    });
  }

  function handleDelete() {
    const sure = window.confirm(
      `Delete "${photo.title}" for good? This can't be undone.`,
    );
    if (!sure) return;

    run("delete", async () => {
      await apiSend(`/api/admin/photos/${photo.id}`, "DELETE");
      // The page takes the card away, so there's no message to show.
      onDelete(photo.id);
      return "";
    });
  }

  const isBusy = busy !== "";
  const usedBy =
    photo.productCount === 0
      ? "Not used by a product"
      : `Used by ${photo.productCount} ${photo.productCount === 1 ? "product" : "products"}`;

  return (
    <div
      className={`rounded-lg border border-stone-200 p-4 ${
        photo.isActive ? "" : "bg-stone-50"
      }`}
    >
      <div className="relative">
        {/* alt="" because the description is right below it. Hidden
            photos are faded, with a "Hidden" badge. */}
        <img
          src={photo.thumbUrl}
          alt=""
          className={`aspect-square w-full rounded object-cover ${
            photo.isActive ? "" : "opacity-50"
          }`}
        />
        {!photo.isActive && (
          <span className="absolute top-2 left-2 rounded-full bg-stone-200 px-2 py-0.5 text-sm font-medium text-stone-700">
            Hidden
          </span>
        )}
      </div>
      <p className="mt-2 text-xs text-stone-500">
        Photo #{photo.id} · {usedBy}
      </p>

      {/* noValidate: our message replaces the browser's pop-ups. */}
      <form onSubmit={handleSave} noValidate className="mt-3 space-y-3">
        <FormField
          id={idFor("title")}
          name="title"
          label="Title"
          maxLength={MAX_TITLE_LENGTH}
          value={form.title}
          onChange={handleInput}
        />

        {/* FormField only makes <input>s, so the description box is here. */}
        <div>
          <label
            htmlFor={idFor("altText")}
            className="mb-1 block text-sm font-medium text-stone-700"
          >
            Description
          </label>
          <textarea
            id={idFor("altText")}
            name="altText"
            rows={2}
            maxLength={MAX_ALT_TEXT_LENGTH}
            aria-describedby={idFor("altText-hint")}
            value={form.altText}
            onChange={handleInput}
            className="w-full rounded border border-stone-300 px-3 py-2"
          />
          <p id={idFor("altText-hint")} className="mt-1 text-xs text-stone-500">
            What's in the photo, for people who can't see it. Like "Pink tumbler
            with the name Emma".
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FormField
            id={idFor("category")}
            name="category"
            label="Category"
            hint="Optional"
            list="photo-categories"
            maxLength={MAX_CATEGORY_LENGTH}
            value={form.category}
            onChange={handleInput}
          />
          <FormField
            id={idFor("sortOrder")}
            name="sortOrder"
            label="Order"
            hint="Lower numbers show first"
            type="number"
            step={1}
            value={form.sortOrder}
            onChange={handleInput}
          />
        </div>

        <button
          type="submit"
          disabled={isBusy}
          className="rounded bg-rose-600 px-4 py-2 text-white hover:bg-rose-700 disabled:opacity-50"
        >
          {busy === "save" ? "Saving..." : "Save"}
        </button>
      </form>

      {/* aria-label: screen readers hear "Hide Red Mug", not just "Hide"
          on every card. */}
      <div className="mt-3 flex flex-wrap gap-4 border-t border-stone-200 pt-3 text-sm">
        <button
          type="button"
          onClick={toggleActive}
          disabled={isBusy}
          aria-label={`${photo.isActive ? "Hide" : "Show"} ${photo.title}`}
          className="text-rose-600 underline disabled:opacity-50"
        >
          {photo.isActive ? "Hide" : "Show"}
        </button>
        {/* Replace is a <label> around a hidden file box, the same as the
            upload box: clicking it opens the file chooser. */}
        <label
          className={`cursor-pointer text-rose-600 underline focus-within:ring-2 focus-within:ring-rose-400 ${
            isBusy ? "pointer-events-none opacity-50" : ""
          }`}
        >
          {busy === "replace" ? "Replacing..." : "Replace"}
          <input
            type="file"
            accept="image/*,.heic,.heif"
            onChange={handleReplace}
            disabled={isBusy}
            aria-label={`Replace ${photo.title}`}
            className="sr-only"
          />
        </label>
        <button
          type="button"
          onClick={handleDelete}
          disabled={isBusy}
          aria-label={`Delete ${photo.title}`}
          className="text-red-700 underline disabled:opacity-50"
        >
          Delete
        </button>
      </div>

      <FormMessage className="mt-3">{error}</FormMessage>
      <FormMessage kind="success" className="mt-3">
        {message}
      </FormMessage>
    </div>
  );
}

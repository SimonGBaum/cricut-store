// The product form (#48), one page for both "/admin/products/new" (add) and
// "/admin/products/:id" (edit). App.jsx wraps it in RequireAdmin.
// Add sends POST /api/admin/products, edit sends PUT /api/admin/products/:id,
// and Save goes back to the product list either way.

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { apiGet, apiSend } from "../../api.js";
import ErrorMessage from "../../components/ErrorMessage.jsx";
import FormField from "../../components/FormField.jsx";
import FormMessage from "../../components/FormMessage.jsx";
import LoadingMessage from "../../components/LoadingMessage.jsx";
import PhotoPicker from "../../components/PhotoPicker.jsx";
import { usePageTitle } from "../../usePageTitle.js";

// The same limits as the server (api/src/routes/admin.js).
const MAX_NAME_LENGTH = 80;
const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_CATEGORY_LENGTH = 40;

// A new product starts with empty boxes and both checkboxes off.
const EMPTY_FORM = {
  name: "",
  description: "",
  category: "",
  price: "",
  allowsPersonalization: false,
  isFeatured: false,
  photoId: "",
};

// Fills the form from a saved product. Text boxes need strings, so the price
// becomes dollars ("24.99") and photoId a string ("" for no photo).
function toFormValues(product) {
  return {
    name: product.name,
    description: product.description,
    category: product.category,
    price: (product.priceCents / 100).toFixed(2),
    allowsPersonalization: product.allowsPersonalization,
    isFeatured: product.isFeatured,
    photoId: product.photoId === null ? "" : String(product.photoId),
  };
}

// Turns the price she typed into whole cents: "24.99" → 2499, "$5" → 500.
// Returns null if it isn't a plain amount with at most 2 decimal places.
function toCents(text) {
  const amount = text.trim().replace(/^\$/, "");
  if (!/^\d+(\.\d{1,2})?$/.test(amount)) return null;
  // Math.round, because 0.29 * 100 is 28.999999999999996 in JavaScript.
  return Math.round(Number(amount) * 100);
}

export default function AdminProductFormPage() {
  // No :id in the URL means this is /admin/products/new.
  const { id } = useParams();
  const isNew = id === undefined;
  usePageTitle(isNew ? "Admin: New product" : "Admin: Edit product");
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [photos, setPhotos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Loads the photo library, every product (for the category suggestions),
  // and, when editing, the product itself. All three at once.
  useEffect(() => {
    Promise.all([
      apiGet("/api/admin/photos"),
      apiGet("/api/admin/products"),
      isNew ? null : apiGet(`/api/admin/products/${id}`),
    ])
      .then(([photoList, products, product]) => {
        setPhotos(photoList);
        // new Set drops the repeats, so each category is listed once.
        setCategories(
          [...new Set(products.map((item) => item.category))].sort(),
        );
        if (product) setForm(toFormValues(product));
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  // One handler for every box. Checkboxes report `checked` (true or false)
  // instead of `value`.
  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    // The same checks and messages as the server, so mistakes show instantly.
    const priceCents = toCents(form.price);
    let problem = "";
    if (!form.name.trim()) problem = "Please enter a name.";
    else if (!form.description.trim()) problem = "Please enter a description.";
    else if (!form.category.trim()) problem = "Please enter a category.";
    else if (priceCents === null || priceCents < 1) {
      problem = "Please enter a price from $0.01 to $10,000.00.";
    }
    if (problem) {
      setError(problem);
      return;
    }

    const body = {
      name: form.name,
      description: form.description,
      category: form.category,
      priceCents,
      allowsPersonalization: form.allowsPersonalization,
      isFeatured: form.isFeatured,
      photoId: form.photoId === "" ? null : Number(form.photoId),
    };

    setError("");
    setSaving(true);
    try {
      if (isNew) {
        await apiSend("/api/admin/products", "POST", body);
      } else {
        await apiSend(`/api/admin/products/${id}`, "PUT", body);
      }
      navigate("/admin/products");
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  if (loading) return <LoadingMessage text="Loading the form..." />;
  if (loadError) return <ErrorMessage what="the product" detail={loadError} />;

  return (
    <div className="max-w-3xl">
      <Link to="/admin/products" className="text-sm text-rose-600 underline">
        ← Products
      </Link>
      <h1 className="mt-2 mb-4 text-3xl font-bold">
        {isNew ? "Add a product" : "Edit product"}
      </h1>

      {/* noValidate: our message replaces the browser's pop-ups. */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 rounded-lg border border-stone-200 p-6"
      >
        <FormField
          id="name"
          name="name"
          label="Name"
          maxLength={MAX_NAME_LENGTH}
          value={form.name}
          onChange={handleChange}
        />

        {/* FormField only makes <input>s, so the description box is here. */}
        <div>
          <label
            htmlFor="description"
            className="mb-1 block text-sm font-medium text-stone-700"
          >
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={5}
            maxLength={MAX_DESCRIPTION_LENGTH}
            value={form.description}
            onChange={handleChange}
            className="w-full rounded border border-stone-300 px-3 py-2"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* list= links the box to the <datalist> below: it suggests the
              categories she already uses, but any new one can be typed. */}
          <FormField
            id="category"
            name="category"
            label="Category"
            hint="Pick one or type a new one."
            list="category-list"
            maxLength={MAX_CATEGORY_LENGTH}
            value={form.category}
            onChange={handleChange}
          />
          <datalist id="category-list">
            {categories.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
          {/* inputMode="decimal" brings up the number pad on phones. */}
          <FormField
            id="price"
            name="price"
            label="Price"
            hint="In dollars, like 24.99"
            inputMode="decimal"
            value={form.price}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="allowsPersonalization"
              checked={form.allowsPersonalization}
              onChange={handleChange}
            />
            Customers can add personalization (a name or message)
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="isFeatured"
              checked={form.isFeatured}
              onChange={handleChange}
            />
            Featured on the home page
          </label>
        </div>

        <PhotoPicker
          photos={photos}
          value={form.photoId}
          onChange={handleChange}
        />

        <FormMessage>{error}</FormMessage>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded bg-rose-600 px-4 py-2 text-white hover:bg-rose-700 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
          <Link
            to="/admin/products"
            className="rounded border border-stone-300 px-4 py-2 hover:bg-stone-50"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

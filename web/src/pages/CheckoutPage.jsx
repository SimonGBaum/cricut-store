// The "/checkout" page (#37): the customer picks Ship or Local pickup, checks
// the shipping address (pre-filled from their profile, GET /api/users/me),
// and can leave a note. "Review order" then shows everything before it's
// placed (#38). App.jsx wraps this page in RequireLogin.
// Orders are requests (README section 12, #36): nothing is paid here, and
// shipping is added on her invoice, so only the item subtotal is shown.

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { apiGet } from "../api.js";
import { formatPrice } from "../formatPrice.js";
import { useCart } from "../context/CartContext.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import FormField from "../components/FormField.jsx";
import FormMessage from "../components/FormMessage.jsx";
import LoadingMessage from "../components/LoadingMessage.jsx";

// Same limit as the server (api/src/routes/orders.js).
const MAX_NOTE_LENGTH = 500;

// The form's starting values, from the profile. The database stores an empty
// optional field as null, but a text box needs a string (same as ProfileForm).
function fromProfile(profile) {
  return {
    deliveryMethod: "ship",
    shipName: `${profile.firstName} ${profile.lastName}`,
    shipStreet: profile.street ?? "",
    shipCity: profile.city ?? "",
    shipState: profile.state ?? "",
    shipZip: profile.zip ?? "",
    customerNotes: "",
  };
}

export default function CheckoutPage() {
  const { items, itemCount, subtotalCents } = useCart();
  // The form's values. null until the profile has loaded.
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  // The message above the buttons, e.g. a missing address field.
  const [error, setError] = useState("");
  // Which step is showing: "details" (this form) or "review" (#38).
  const [step, setStep] = useState("details");

  // Runs once when the page opens, to pre-fill the form.
  useEffect(() => {
    apiGet("/api/users/me")
      .then((profile) => setForm(fromProfile(profile)))
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // One handler for every box, and for the two radio buttons too: each has
  // a `name` that matches a key in `form`.
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const address = [
      form.shipName,
      form.shipStreet,
      form.shipCity,
      form.shipState,
      form.shipZip,
    ];
    // Same rule and message as the server, so the mistake shows instantly.
    if (
      form.deliveryMethod === "ship" &&
      address.some((value) => !value.trim())
    ) {
      setError("Please fill in the whole shipping address.");
      return;
    }
    setError("");
    setStep("review");
  }

  // Nothing to check out. (The cart page's Checkout link only shows when the
  // cart has items, but someone can still type /checkout.)
  if (items.length === 0) {
    return (
      <div>
        <h1 className="mb-4 text-3xl font-bold">Checkout</h1>
        <p className="mb-4 text-stone-600">Your cart is empty.</p>
        <Link to="/" className="font-medium text-rose-600 underline">
          Browse the shop
        </Link>
      </div>
    );
  }

  if (loading) return <LoadingMessage text="Loading checkout..." />;
  if (loadError) {
    return <ErrorMessage what="your details" detail={loadError} />;
  }

  // TODO (#38): the real review step (items, delivery, notes, Place order).
  if (step === "review") {
    return (
      <div>
        <h1 className="mb-4 text-3xl font-bold">Review your order</h1>
        <p className="mb-4 text-stone-500">The review step comes in #38.</p>
        <button
          type="button"
          onClick={() => setStep("details")}
          className="rounded border border-stone-300 px-4 py-2 hover:bg-stone-50"
        >
          Edit details
        </button>
      </div>
    );
  }

  const isShip = form.deliveryMethod === "ship";

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-6 text-3xl font-bold">Checkout</h1>

      {/* noValidate: our message replaces the browser's pop-ups. */}
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* A fieldset + legend groups the radio buttons, so screen readers
            announce the question along with each choice. */}
        <fieldset>
          <legend className="mb-2 font-semibold">
            How would you like to get your order?
          </legend>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="deliveryMethod"
                value="ship"
                checked={isShip}
                onChange={handleChange}
              />
              Ship it to me
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="deliveryMethod"
                value="pickup"
                checked={!isShip}
                onChange={handleChange}
              />
              Local pickup (free)
            </label>
          </div>
        </fieldset>

        {/* The address only matters for shipping. Switching to pickup hides
            it but keeps what was typed, in case they switch back. */}
        {isShip && (
          <fieldset className="space-y-4">
            <legend className="mb-1 font-semibold">Shipping address</legend>
            <p className="text-sm text-stone-500">
              Changes here are for this order only. To change your saved
              address, edit your profile.
            </p>
            <FormField
              id="shipName"
              name="shipName"
              label="Full name"
              autoComplete="name"
              value={form.shipName}
              onChange={handleChange}
            />
            <FormField
              id="shipStreet"
              name="shipStreet"
              label="Street address"
              autoComplete="street-address"
              value={form.shipStreet}
              onChange={handleChange}
            />
            {/* The same 4-column row as ProfileForm: City takes 2 columns. */}
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="sm:col-span-2">
                <FormField
                  id="shipCity"
                  name="shipCity"
                  label="City"
                  autoComplete="address-level2"
                  value={form.shipCity}
                  onChange={handleChange}
                />
              </div>
              <FormField
                id="shipState"
                name="shipState"
                label="State"
                autoComplete="address-level1"
                value={form.shipState}
                onChange={handleChange}
              />
              <FormField
                id="shipZip"
                name="shipZip"
                label="ZIP"
                autoComplete="postal-code"
                value={form.shipZip}
                onChange={handleChange}
              />
            </div>
          </fieldset>
        )}

        <div>
          <label
            htmlFor="customerNotes"
            className="mb-1 block text-sm font-medium text-stone-700"
          >
            Notes for your order (optional)
          </label>
          <textarea
            id="customerNotes"
            name="customerNotes"
            aria-describedby="customerNotes-hint"
            rows={3}
            maxLength={MAX_NOTE_LENGTH}
            value={form.customerNotes}
            onChange={handleChange}
            className="w-full rounded border border-stone-300 px-3 py-2"
          />
          <p id="customerNotes-hint" className="mt-1 text-xs text-stone-500">
            A date you need it by, the best way to reach you…{" "}
            {form.customerNotes.length}/{MAX_NOTE_LENGTH}
          </p>
        </div>

        <div className="rounded-lg border border-stone-200 bg-stone-50 p-4">
          <p className="flex justify-between font-semibold">
            <span>
              Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
            </span>
            <span>{formatPrice(subtotalCents)}</span>
          </p>
          <p className="mt-1 text-sm text-stone-600">
            Nothing is charged now. We'll confirm your order and send an
            invoice. Shipping (if any) is added to your invoice.
          </p>
        </div>

        <FormMessage>{error}</FormMessage>

        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded bg-rose-600 px-4 py-2 text-white hover:bg-rose-700"
          >
            Review order
          </button>
          <Link
            to="/cart"
            className="rounded border border-stone-300 px-4 py-2 hover:bg-stone-50"
          >
            Back to cart
          </Link>
        </div>
      </form>
    </div>
  );
}

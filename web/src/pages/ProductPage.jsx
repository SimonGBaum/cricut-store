// One product's page ("/products/:id"): reads the id from the URL, loads the
// product from GET /api/products/:id, and shows its photo (click to enlarge) in the
// wider left column, then its price, description, and a "made to order" note, with a
// quantity box, a personalization note box (when the product allows it), and an
// "Add to cart" button.

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { apiGet } from "../api.js";
import { formatPrice } from "../formatPrice.js";
import LoadingMessage from "../components/LoadingMessage.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import FormField from "../components/FormField.jsx";
import FormMessage from "../components/FormMessage.jsx";
import Lightbox from "../components/Lightbox.jsx";
import { clampQuantity, useCart } from "../context/CartContext.jsx";
import { usePageTitle } from "../usePageTitle.js";

// Longest personalization note allowed (the textarea stops typing at this).
const MAX_NOTE_LENGTH = 500;

// The "Made to order" wording on every product page (#8). No day count yet:
// add her processing time here once she decides it (#54, FAQ and policies).
const MADE_TO_ORDER_NOTE =
  "each piece is made by hand after you order, so please allow time before it ships or is ready for pickup.";

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Kept as text, so the box can be empty while someone is typing.
  const [quantity, setQuantity] = useState("1");
  // "Added 2 to your cart." after a click; "" hides the message.
  const [addedMessage, setAddedMessage] = useState("");
  // The personalization note, e.g. "Emma, pink and gold".
  const [note, setNote] = useState("");
  // true while the Lightbox shows the photo bigger.
  const [showPhoto, setShowPhoto] = useState(false);
  const { addItem } = useCart();
  // The tab shows the product's name once it has loaded (#56).
  usePageTitle(product ? product.name : "Product");

  // Runs again whenever the id in the URL changes.
  useEffect(() => {
    setLoading(true);
    setError("");
    setQuantity("1");
    setAddedMessage("");
    setNote("");
    apiGet(`/api/products/${id}`)
      .then(setProduct)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  // Adds the chosen quantity (and note, if any) to the cart and says so.
  function handleAdd(event) {
    event.preventDefault(); // stop the browser reloading the page.
    const amount = clampQuantity(quantity);
    // trim() drops spaces at the ends, so "Emma" and "Emma " are one line.
    const trimmedNote = note.trim();
    addItem(product, amount, trimmedNote);
    setQuantity(String(amount)); // show the tidied number (e.g. 150 → 99)
    setNote(""); // ready for the next one
    setAddedMessage(
      `Added ${amount} to your cart${trimmedNote ? " with your note" : ""}.`,
    );
  }

  if (loading) return <LoadingMessage text="Loading product..." />;
  if (error) return <ErrorMessage what="this product" detail={error} />;

  return (
    <div className="grid gap-8 md:grid-cols-5">
      {/* A button, so the bigger view opens from the keyboard too.
          self-start stops the grid stretching it taller than the photo. */}
      <button
        type="button"
        onClick={() => setShowPhoto(true)}
        aria-label={`View a larger photo of ${product.name}`}
        className="block cursor-zoom-in self-start overflow-hidden rounded-lg border border-stone-200 md:col-span-3"
      >
        <img src={product.largeUrl} alt={product.imageAlt} className="w-full" />
      </button>
      <div className="md:col-span-2">
        <p className="text-sm text-stone-500">{product.category}</p>
        <h1 className="text-3xl font-bold">{product.name}</h1>
        <p className="mt-2 text-2xl text-rose-600">
          {formatPrice(product.priceCents)}
        </p>
        <p className="mt-4 whitespace-pre-line">{product.description}</p>
        {/* Every piece is made after the order comes in (#8). */}
        <p className="mt-4 rounded border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-600">
          <span className="font-medium text-stone-700">Made to order:</span>{" "}
          {MADE_TO_ORDER_NOTE}{" "}
          <Link to="/faq" className="font-medium text-rose-600 underline">
            How long does it take?
          </Link>
        </p>
        {/* A <form>, so pressing Enter in the quantity box also adds.
            noValidate: we tidy the number ourselves (150 → 99) instead of
            letting the browser block the click. */}
        <form onSubmit={handleAdd} noValidate className="mt-6 space-y-4">
          {/* The note box only shows for products that can be personalized. */}
          {product.allowsPersonalization && (
            <div>
              <label
                htmlFor="personalization"
                className="mb-1 block text-sm font-medium text-stone-700"
              >
                Personalization (optional)
              </label>
              <textarea
                id="personalization"
                aria-describedby="personalization-hint"
                rows={3}
                maxLength={MAX_NOTE_LENGTH}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                className="w-full rounded border border-stone-300 px-3 py-2"
              />
              <p
                id="personalization-hint"
                className="mt-1 text-xs text-stone-500"
              >
                Name, colors, date… anything we should add. {note.length}/
                {MAX_NOTE_LENGTH}
              </p>
            </div>
          )}

          <div className="flex items-end gap-3">
            <div className="w-24">
              <FormField
                id="quantity"
                label="Quantity"
                type="number"
                inputMode="numeric"
                min="1"
                max="99"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
            </div>
            <button
              type="submit"
              className="rounded bg-rose-600 px-4 py-2 text-white hover:bg-rose-700"
            >
              Add to cart
            </button>
          </div>
        </form>

        <FormMessage kind="success" className="mt-4">
          {addedMessage && (
            <>
              {addedMessage}{" "}
              <Link to="/cart" className="font-medium underline">
                View cart
              </Link>
            </>
          )}
        </FormMessage>
      </div>
      {showPhoto && (
        <Lightbox
          photos={[
            {
              src: product.largeUrl,
              alt: product.imageAlt,
              title: product.name,
            },
          ]}
          onClose={() => setShowPhoto(false)}
        />
      )}
    </div>
  );
}

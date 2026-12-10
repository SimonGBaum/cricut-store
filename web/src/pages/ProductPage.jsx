// One product's page ("/products/:id"): reads the id from the URL, loads the
// product from GET /api/products/:id, and shows its photo, price, and
// description, with a quantity box and an "Add to cart" button.

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { apiGet } from "../api.js";
import { formatPrice } from "../formatPrice.js";
import LoadingMessage from "../components/LoadingMessage.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import FormField from "../components/FormField.jsx";
import FormMessage from "../components/FormMessage.jsx";
import { clampQuantity, useCart } from "../context/CartContext.jsx";

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Kept as text, so the box can be empty while someone is typing.
  const [quantity, setQuantity] = useState("1");
  // "Added 2 to your cart." after a click; "" hides the message.
  const [addedMessage, setAddedMessage] = useState("");
  const { addItem } = useCart();

  // Runs again whenever the id in the URL changes.
  useEffect(() => {
    setLoading(true);
    setError("");
    setQuantity("1");
    setAddedMessage("");
    apiGet(`/api/products/${id}`)
      .then(setProduct)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  // Adds the chosen quantity to the cart and says so.
  function handleAdd(event) {
    event.preventDefault(); // stop the browser reloading the page
    const amount = clampQuantity(quantity);
    addItem(product, amount);
    setQuantity(String(amount)); // show the tidied number (e.g. 150 → 99)
    setAddedMessage(`Added ${amount} to your cart.`);
  }

  if (loading) return <LoadingMessage text="Loading product..." />;
  if (error) return <ErrorMessage what="this product" detail={error} />;

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <img
        src={product.imageUrl}
        alt={product.name}
        className="w-full rounded-lg border border-stone-200"
      />
      <div>
        <p className="text-sm text-stone-500">{product.category}</p>
        <h1 className="text-3xl font-bold">{product.name}</h1>
        <p className="mt-2 text-2xl text-rose-600">
          {formatPrice(product.priceCents)}
        </p>
        <p className="mt-4">{product.description}</p>
        {product.allowsPersonalization && (
          <p className="mt-2 text-sm text-stone-500">
            This item can be personalized.
          </p>
        )}
        {/* A <form>, so pressing Enter in the quantity box also adds.
            noValidate: we tidy the number ourselves (150 → 99) instead of
            letting the browser block the click. */}
        <form
          onSubmit={handleAdd}
          noValidate
          className="mt-6 flex items-end gap-3"
        >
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
    </div>
  );
}

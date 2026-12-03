// One product's page ("/products/:id"): reads the id from the URL, loads the
// product from GET /api/products/:id, and shows its photo, price, and description.

import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { apiGet } from "../api.js";
import { formatPrice } from "../formatPrice.js";
import LoadingMessage from "../components/LoadingMessage.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Runs again whenever the id in the URL changes.
  useEffect(() => {
    setLoading(true);
    setError("");
    apiGet(`/api/products/${id}`)
      .then(setProduct)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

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
        {/* TODO (Phase 4): make this button add the product to the cart. */}
        <button
          type="button"
          disabled
          className="mt-6 rounded bg-rose-600 px-4 py-2 text-white disabled:opacity-50"
        >
          Add to cart (coming soon)
        </button>
      </div>
    </div>
  );
}

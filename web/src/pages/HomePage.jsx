// The home page ("/"): loads every product from GET /api/products and shows
// them in a grid of ProductCards. Uses api.js to fetch.

import { useEffect, useState } from "react";
import { apiGet } from "../api.js";
import ProductCard from "../components/ProductCard.jsx";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Runs once, after the page first appears, to load products.
  useEffect(() => {
    apiGet("/api/products")
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // TODO (Phase 1): "Featured" section and category filter buttons.
  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Handmade Cricut Creations</h1>

      {loading && <p>Loading products...</p>}
      {error && <p className="text-red-600">Couldn't load products: {error}</p>}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

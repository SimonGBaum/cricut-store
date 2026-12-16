// Search results ("/search?q=..."): loads all products, then keeps the ones
// whose name, description, or category contain the search words. The filtering
// happens in the browser because a small shop has few enough products.

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { apiGet } from "../api.js";
import ProductCard from "../components/ProductCard.jsx";
import NoResults from "../components/NoResults.jsx";
import LoadingMessage from "../components/LoadingMessage.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { usePageTitle } from "../usePageTitle.js";

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  usePageTitle(query ? `Search: ${query}` : "Search");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet("/api/products")
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const words = query.toLowerCase();
  const results = products.filter((product) =>
    [product.name, product.description, product.category].some((text) =>
      text.toLowerCase().includes(words),
    ),
  );
  const categories = [...new Set(products.map((product) => product.category))];

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Search results for "{query}"</h1>

      {loading && <LoadingMessage text="Loading products..." />}
      {error && <ErrorMessage what="the products" detail={error} />}
      {!loading && !error && results.length === 0 && (
        <NoResults query={query} categories={categories} />
      )}

      {/* Screen readers navigate by heading levels. This h2 sits between the
          page's h1 and each card's h3 (#57); sr-only hides it on screen. */}
      {results.length > 0 && (
        <h2 className="sr-only">
          {results.length} matching{" "}
          {results.length === 1 ? "product" : "products"}
        </h2>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {results.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

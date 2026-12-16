// The home page ("/"): loads every product from GET /api/products and shows
// them in a grid of ProductCards, with CategoryFilter buttons above the grid.
// The chosen category is kept in the URL (?category=Shirts). Uses api.js to fetch.
// Products with isFeatured show in a "Featured" section above the filter, unless a
// category is chosen.

import { useEffect, useState } from "react";
import { apiGet } from "../api.js";
import ProductCard from "../components/ProductCard.jsx";
import { useSearchParams } from "react-router";
import CategoryFilter from "../components/CategoryFilter.jsx";
import LoadingMessage from "../components/LoadingMessage.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { usePageTitle } from "../usePageTitle.js";

export default function HomePage() {
  usePageTitle();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const selected = searchParams.get("category") || "";
  //Each category once, in the order products appear.
  const categories = [...new Set(products.map((product) => product.category))];
  const shown = selected
    ? products.filter((product) => product.category === selected)
    : products;
  // Products picked for the top of the page (#9). Only shown on "All".
  const featured = products.filter((product) => product.isFeatured);
  const showFeatured = !loading && !error && !selected && featured.length > 0;

  function chooseCategory(category) {
    // Empty category means "All", so remove ?category= from the URL.
    setSearchParams(category ? { category } : {});
  }

  // Runs once, after the page first appears, to load products.
  useEffect(() => {
    apiGet("/api/products")
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Handmade Cricut Creations</h1>
      {showFeatured && (
        <section aria-labelledby="featured-heading" className="mb-10">
          <h2 id="featured-heading" className="mb-4 text-2xl font-semibold">
            Featured
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
      {showFeatured && (
        <h2 className="mb-4 text-2xl font-semibold">All products</h2>
      )}
      {!loading && !error && (
        <CategoryFilter
          categories={categories}
          selected={selected}
          onSelect={chooseCategory}
        />
      )}
      {loading && <LoadingMessage text="Loading products..." />}
      {error && <ErrorMessage what="the products" detail={error} />}
      {!loading && !error && shown.length === 0 && (
        <p className="text-stone-500">No products in "{selected}" right now.</p>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {shown.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

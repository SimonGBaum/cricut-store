// Friendly "nothing found" box for SearchPage. Suggests categories and a
// link back to all products so the customer can keep shopping.
// Used by SearchPage.jsx.

import { Link } from "react-router";

export default function NoResults({ query, categories }) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-6 text-center">
      <p className="text-lg font-semibold">
        We couldn't find anything for "{query}".
      </p>
      <p className="mt-2 text-stone-500">
        Try a different word, or browse a category:
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {categories.map((category) => (
          <Link
            key={category}
            to={`/search?q=${encodeURIComponent(category)}`}
            className="rounded-full border border-rose-200 px-3 py-1 text-rose-600 hover:bg-rose-50"
          >
            {category}
          </Link>
        ))}
      </div>

      <Link
        to="/"
        className="mt-6 inline-block rounded bg-rose-600 px-4 py-2 text-white hover:bg-rose-700"
      >
        Browse all products
      </Link>

      <p className="mt-6 text-sm text-stone-500">
        Want something custom?{" "}
        <Link to="/about" className="text-rose-600 underline">
          Ask us!
        </Link>
      </p>
    </div>
  );
}

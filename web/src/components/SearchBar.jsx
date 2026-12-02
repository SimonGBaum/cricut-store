// The search box in the NavBar. On submit it goes to /search?q=..., where
// SearchPage does the actual filtering.

import { useState } from "react";
import { useNavigate } from "react-router";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  function handleSubmit(event) {
    // Stop the browser from reloading the page, which is what forms do by default.
    event.preventDefault();
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <form onSubmit={handleSubmit} role="search" className="flex flex-1 gap-2">
      <label htmlFor="search" className="sr-only">
        Search products
      </label>
      <input
        id="search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search products..."
        className="w-full min-w-0 rounded border border-stone-300 px-3 py-1.5"
      />
      <button type="submit" className="rounded bg-rose-600 px-3 py-1.5 text-white hover:bg-rose-700">
        Search
      </button>
    </form>
  );
}

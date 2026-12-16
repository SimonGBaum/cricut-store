// The 404 page. App.jsx shows it for any URL that matches no other route ("*").

import { Link } from "react-router";
import { usePageTitle } from "../usePageTitle.js";

export default function NotFoundPage() {
  usePageTitle("Page not found");
  return (
    <div className="text-center">
      <h1 className="mb-4 text-3xl font-bold">Page not found</h1>
      <p className="mb-6 text-stone-500">We couldn't find the page you were looking for.</p>
      <Link to="/" className="text-rose-600 underline">
        Back to the shop
      </Link>
    </div>
  );
}

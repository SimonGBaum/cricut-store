// Shared error box: a friendly headline, what failed, the reason in a small
// text, a "Try again" button, and a link home.
// Used by HomePage, SearchPage, and ProductPage when a request fails.

import { Link } from "react-router";

export default function ErrorMessage({ what, detail }) {
  return (
    <div
      role="alert"
      className="mx-auto max-w-md rounded-lg border border-red-200 bg-red-50 p-6 text-center"
    >
      <p className="text-lg font-semibold text-red-700">
        Sorry, something went wrong.
      </p>
      <p className="mt-1 text-stone-700">We couldn't load {what}.</p>
      {detail && <p className="mt-1 text-sm text-stone-500">({detail})</p>}

      <div className="mt-4 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded bg-rose-600 px-4 py-2 text-white hover:bg-rose-700"
        >
          Try again
        </button>
        <Link to="/" className="text-rose-600 underline">
          Back to the shop
        </Link>
      </div>
    </div>
  );
}

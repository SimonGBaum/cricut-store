// The examples gallery ("/gallery", #85): loads GET /api/photos and shows the
// shop owner's past work as a grid of thumbnails. Clicking one opens the
// Lightbox (#84) at that photo, in the large size. CategoryFilter buttons
// appear once photos have 2 or more categories (kept in ?category=, like
// HomePage). Admins also see each photo's ID, for the content sheet (#88).

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { apiGet } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import CategoryFilter from "../components/CategoryFilter.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Lightbox from "../components/Lightbox.jsx";
import LoadingMessage from "../components/LoadingMessage.jsx";
import { usePageTitle } from "../usePageTitle.js";

export default function GalleryPage() {
  usePageTitle("Gallery");
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Which photo (its position in `shown`) is open in the Lightbox, or null.
  const [openIndex, setOpenIndex] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const selected = searchParams.get("category") || "";
  // Each category once, skipping photos that don't have one yet.
  const categories = [
    ...new Set(photos.map((photo) => photo.category).filter(Boolean)),
  ];
  const shown = selected
    ? photos.filter((photo) => photo.category === selected)
    : photos;
  // The Lightbox wants { src, alt, title }, using the large size.
  const lightboxPhotos = shown.map((photo) => ({
    src: photo.largeUrl,
    alt: photo.altText,
    title: photo.title,
  }));

  function chooseCategory(category) {
    // Empty category means "All", so remove ?category= from the URL.
    setSearchParams(category ? { category } : {});
  }

  // Runs once, after the page first appears, to load the photos.
  useEffect(() => {
    apiGet("/api/photos")
      .then(setPhotos)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold">Gallery</h1>
      <p className="mb-6 text-stone-600">
        Some of the things we've made. Click a photo to see it larger.
      </p>

      {/* One category isn't worth a filter, so only show it for 2 or more. */}
      {!loading && !error && categories.length >= 2 && (
        <CategoryFilter
          categories={categories}
          selected={selected}
          onSelect={chooseCategory}
        />
      )}
      {loading && <LoadingMessage text="Loading photos..." />}
      {error && <ErrorMessage what="the gallery" detail={error} />}
      {!loading && !error && shown.length === 0 && (
        <p className="text-stone-500">No photos here yet. Check back soon!</p>
      )}

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((photo, index) => (
          <li key={photo.id}>
            {/* A button, so the photo can be opened with the keyboard too. */}
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              className="block w-full overflow-hidden rounded-lg bg-stone-100"
            >
              {/* width/height let the browser save the right space before the
                  image arrives. loading="lazy" waits to download photos until
                  they're scrolled near. aspect-square + object-cover crops each
                  one to a neat square; the Lightbox shows the whole photo. */}
              <img
                src={photo.thumbUrl}
                alt={photo.altText}
                width={photo.width}
                height={photo.height}
                loading="lazy"
                className="aspect-square w-full object-cover transition-transform duration-300 hover:scale-105"
              />
            </button>
            {isAdmin && (
              <p className="mt-1 text-sm text-stone-500">Photo #{photo.id}</p>
            )}
          </li>
        ))}
      </ul>

      {openIndex !== null && (
        <Lightbox
          photos={lightboxPhotos}
          startIndex={openIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </div>
  );
}

// The "/admin/photos" page (#87): the shop owner's photo library. The upload
// box (PhotoUploadBox) sits at the top, and below it is one PhotoCard per
// photo, hidden ones too, in gallery order. Each card saves its own labels,
// and hides, shows, replaces or deletes its photo. Loads
// GET /api/admin/photos. App.jsx wraps it in RequireAdmin.

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { apiGet, apiUpload } from "../../api.js";
import ErrorMessage from "../../components/ErrorMessage.jsx";
import FormMessage from "../../components/FormMessage.jsx";
import LoadingMessage from "../../components/LoadingMessage.jsx";
import PhotoCard from "../../components/PhotoCard.jsx";
import PhotoUploadBox from "../../components/PhotoUploadBox.jsx";
import { usePageTitle } from "../../usePageTitle.js";

// Gallery order, the same as the server: lower sortOrder first, then oldest
// first. So a card moves to its new place when its order is saved.
function inGalleryOrder(photos) {
  return [...photos].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
}

export default function AdminPhotosPage() {
  usePageTitle("Admin: Photos");
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // The upload's progress and result. Separate from `error`, which
  // replaces the whole page when the library can't load.
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadError, setUploadError] = useState("");

  // Runs once when the page opens.
  useEffect(() => {
    apiGet("/api/admin/photos")
      .then(setPhotos)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // The upload box hands over the chosen or dropped files.
  async function handleFiles(files) {
    if (files.length === 0) return;
    setUploadMessage("");
    setUploadError("");
    setUploading(true);
    // FormData is how a browser sends files. Each goes in the "photos" field.
    const formData = new FormData();
    for (const file of files) {
      formData.append("photos", file);
    }
    try {
      const { added, failed } = await apiUpload("/api/admin/photos", formData);
      setPhotos((current) => inGalleryOrder([...current, ...added]));
      setUploadMessage(
        `Added ${added.length} ${added.length === 1 ? "photo" : "photos"}. Give each one a title and description below.`,
      );
      // Some worked and some didn't (if none worked, apiUpload threw).
      if (failed.length > 0) {
        const names = failed.map((file) => file.name).join(", ");
        setUploadError(
          `Couldn't add ${names}. Photos must be HEIC, JPEG, PNG or WebP.`,
        );
      }
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  }

  // A card saved, hid, showed or replaced its photo: swap in the new copy.
  function handleChange(updated) {
    setPhotos((current) =>
      inGalleryOrder(
        current.map((photo) => (photo.id === updated.id ? updated : photo)),
      ),
    );
  }

  // A card deleted its photo: take it out of the list.
  function handleDelete(id) {
    setPhotos((current) => current.filter((photo) => photo.id !== id));
  }

  if (loading) return <LoadingMessage text="Loading photos..." />;
  if (error) return <ErrorMessage what="the photos" detail={error} />;

  const hiddenCount = photos.filter((photo) => !photo.isActive).length;
  // Each category once, skipping photos without one, for the suggestions.
  const categories = [
    ...new Set(photos.map((photo) => photo.category).filter(Boolean)),
  ].sort();

  return (
    <div>
      <Link to="/admin" className="text-sm text-rose-600 underline">
        ← Shop admin
      </Link>
      <h1 className="mt-2 text-3xl font-bold">Photos</h1>
      <p className="mb-4 text-stone-600">
        {photos.length} {photos.length === 1 ? "photo" : "photos"}
        {hiddenCount > 0 && `, ${hiddenCount} hidden`}. The gallery shows them
        in this order.
      </p>

      <PhotoUploadBox onFiles={handleFiles} uploading={uploading} />
      <FormMessage kind="success" className="mt-3">
        {uploadMessage}
      </FormMessage>
      <FormMessage className="mt-3">{uploadError}</FormMessage>

      {/* Every card's Category box suggests these (list="photo-categories"). */}
      <datalist id="photo-categories">
        {categories.map((category) => (
          <option key={category} value={category} />
        ))}
      </datalist>

      {photos.length === 0 ? (
        <p className="mt-6 text-stone-600">
          No photos yet. Upload your first ones above.
        </p>
      ) : (
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <li key={photo.id}>
              <PhotoCard
                photo={photo}
                onChange={handleChange}
                onDelete={handleDelete}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

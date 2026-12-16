// The upload box on the photo library page (#87): drag photos onto it, or
// click it to choose them (on an iPhone that opens the photo picker). It
// only collects the files: `onFiles` (from the page) uploads them. While
// `uploading` is true it's grayed out and takes no new files.

import { useState } from "react";

export default function PhotoUploadBox({ onFiles, uploading }) {
  // True while files are dragged over the box, so it lights up.
  const [dragging, setDragging] = useState(false);

  // Without preventDefault, the browser would open a dropped photo as a new
  // page instead of letting the box have it.
  function handleDragOver(event) {
    event.preventDefault();
    setDragging(true);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    // [...files] turns the browser's FileList into a normal array.
    if (!uploading) onFiles([...event.dataTransfer.files]);
  }

  function handleChoose(event) {
    onFiles([...event.target.files]);
    // Empties the file box, so choosing the same photo again still works.
    event.target.value = "";
  }

  return (
    // A <label> around the file box: clicking anywhere on it opens the file
    // chooser. focus-within shows a ring when the keyboard is on it.
    <label
      onDragOver={handleDragOver}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`block cursor-pointer rounded-lg border-2 border-dashed p-8 text-center focus-within:ring-2 focus-within:ring-rose-400 ${
        dragging ? "border-rose-600 bg-rose-50" : "border-stone-300"
      } ${uploading ? "pointer-events-none opacity-50" : "hover:bg-stone-50"}`}
    >
      {/* sr-only: the file box is invisible but still works with the
          keyboard and screen readers. accept lists photos only; .heic and
          .heif are named because some computers don't count them as images. */}
      <input
        type="file"
        multiple
        accept="image/*,.heic,.heif"
        onChange={handleChoose}
        disabled={uploading}
        className="sr-only"
      />
      <span className="block text-lg font-medium text-rose-600">
        {uploading ? "Uploading..." : "Drop photos here, or click to choose"}
      </span>
      <span className="mt-1 block text-sm text-stone-500">
        HEIC, JPEG, PNG or WebP. Up to 20 at a time, 30 MB each.
      </span>
    </label>
  );
}

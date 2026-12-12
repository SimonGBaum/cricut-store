// A "click to see it bigger" photo viewer (#84), used by the examples gallery
// (#85) and the product page (#8). Built on the browser's own <dialog>, which
// handles Esc, keeps Tab inside, draws the dark backdrop, and puts focus back on
// the thumbnail that opened it when it closes.
//
// Keep the open photo's number in state (null = closed) and only render the
// Lightbox while it's open:
//  {openIndex !== null && (
//      <Lightbox photos={photos} startIndex={openIndex} onClose={() => setOpenIndex(null)} />
//  )}
// photos is an array of { src, alt, title }. Use the large.webp for src.

import { useEffect, useRef, useState } from "react";

// How far (in pixels) a finger has to slide sideways to count as a swipe.
const SWIPE_DISTANCE = 50;

export default function Lightbox({ photos, startIndex = 0, onClose }) {
  const dialogRef = useRef(null);
  const touchStartX = useRef(null);
  const [index, setIndex] = useState(startIndex);
  const photo = photos[index];
  const hasMany = photos.length > 1;

  // Open as soon as it appears. The "if" matters in development, where
  // React's StrictMode runs this twice.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  // Wraps around: "next" on the last photo goes back to the first.
  function showPrevious() {
    setIndex((current) => (current - 1 + photos.length) % photos.length);
  }

  function showNext() {
    setIndex((current) => (current + 1) % photos.length);
  }

  // Closing this way fires the dialog's "close" event, which calls onClose.
  function close() {
    dialogRef.current.close();
  }

  // A click on the dialog itself (not the photo, caption, or a button)
  // means the dark area around the photo was clicked.
  function handleClick(event) {
    if (event.target === event.currentTarget) close();
  }

  function handleKeyDown(event) {
    if (!hasMany) return;
    if (event.key === "ArrowLeft") showPrevious();
    if (event.key === "ArrowRight") showNext();
  }

  function handleTouchStart(event) {
    touchStartX.current = event.touches[0].clientX;
  }

  function handleTouchEnd(event) {
    if (!hasMany || touchStartX.current === null) return;
    const distance = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (distance > SWIPE_DISTANCE) showPrevious();
    if (distance < -SWIPE_DISTANCE) showNext();
  }

  const arrowStyle =
    "absolute top-1/2 -translate-y-1/2 rounded-full bg-black/60 px-4 py-2 text-3xl text-white hover:bg-black/80";

  return (
    <dialog
      ref={dialogRef}
      aria-label="Photo viewer"
      onClose={onClose}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="m-0 h-dvh max-h-none w-dvw max-w-none flex-col items-center justify-center gap-3 bg-transparent p-4 text-white backdrop:bg-black/85 open:flex"
    >
      <button
        type="button"
        onClick={close}
        aria-label="Close"
        className="absolute right-4 top-4 rounded-full bg-black/60 px-3 py-1 text-2xl hover:bg-black/80"
      >
        ×
      </button>

      <img
        src={photo.src}
        alt={photo.alt}
        className="max-h-[80dvh] max-w-full object-contain"
      />
      <p aria-live="polite" className="text-center">
        {photo.title}
        {hasMany && (
          <span className="text-stone-300">
            {" "}
            ({index + 1} of {photos.length})
          </span>
        )}
      </p>

      {hasMany && (
        <>
          <button
            type="button"
            onClick={showPrevious}
            aria-label="Previous photo"
            className={`${arrowStyle} left-2`}
          >
            ‹
          </button>
          <button
            type="button"
            onClick={showNext}
            aria-label="Next photo"
            className={`${arrowStyle} right-2`}
          >
            ›
          </button>
        </>
      )}
    </dialog>
  );
}

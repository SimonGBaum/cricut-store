// The photo choice on the product form (#48): a grid of thumbnails from the
// photo library, plus "No photo". They're radio buttons underneath, so only
// one can be chosen, and the arrow keys move between them.
//
// `value` is the chosen photo's id as a string ("" means no photo), and
// `onChange` is the form's handleChange, so the radios need name="photoId".

export default function PhotoPicker({ photos, value, onChange }) {
  // The chosen tile gets a rose border; the rest get a clear one, so nothing
  // shifts. focus-within shows a ring when the keyboard is on a tile.
  function tileClass(isChosen) {
    return `block cursor-pointer rounded border-2 p-1 text-center text-xs focus-within:ring-2 focus-within:ring-rose-400 ${
      isChosen ? "border-rose-600 bg-rose-50" : "border-transparent"
    }`;
  }

  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium text-stone-700">Photo</legend>
      <p className="mb-2 text-xs text-stone-500">
        A hidden photo doesn't show in the shop, so the product shows "Photo
        coming soon" until the photo is shown again.
      </p>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        <label className={tileClass(value === "")}>
          {/* sr-only: the radio is still there for the keyboard and screen
              readers, but the tile is what you see. */}
          <input
            type="radio"
            name="photoId"
            value=""
            checked={value === ""}
            onChange={onChange}
            className="sr-only"
          />
          <span className="flex aspect-square w-full items-center justify-center rounded bg-stone-100 text-stone-500">
            None
          </span>
          <span className="mt-1 block">No photo</span>
        </label>
        {photos.map((photo) => (
          <label
            key={photo.id}
            className={tileClass(value === String(photo.id))}
          >
            <input
              type="radio"
              name="photoId"
              value={String(photo.id)}
              checked={value === String(photo.id)}
              onChange={onChange}
              className="sr-only"
            />
            {/* alt="" because the title underneath names it. */}
            <img
              src={photo.thumbUrl}
              alt=""
              className="aspect-square w-full rounded object-cover"
            />
            <span className="mt-1 block truncate">
              {photo.title}
              {!photo.isActive && " (hidden)"}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

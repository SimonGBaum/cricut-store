// A row of filter buttons: "All" plus one per choice. Used for categories
// (HomePage, GalleryPage) and order statuses (AdminOrdersPage, #51). The
// page decides what happens on a click.

export default function CategoryFilter({ categories, selected, onSelect }) {
  //"All" is shown as an empty string, meaning "no category chosen."
  const options = ["", ...categories];

  return (
    <div className="mb-6 flex flex-wrap gap-2">
      {options.map((category) => {
        const isSelected = category === selected;
        return (
          <button
            key={category || "all"}
            type="button"
            onClick={() => onSelect(category)}
            aria-pressed={isSelected}
            className={
              isSelected
                ? "rounded-full border border-rose-600 bg-rose-600 px-3 py-1 text-white"
                : "rounded-full border border-rose-200 px-3 py-1 text-rose-600 hover:bg-rose-50"
            }
          >
            {category || "All"}
          </button>
        );
      })}
    </div>
  );
}

// One product tile (photo, name, price) that links to the product page.
// Used in the product grids on HomePage and SearchPage.

import { Link } from "react-router";
import { formatPrice } from "../formatPrice.js";

export default function ProductCard({ product }) {
  return (
    <Link
      to={`/products/${product.id}`}
      className="block overflow-hidden rounded-lg border border-stone-200 bg-white hover:shadow-md"
    >
      {/* alt="": the name just below already says what this is, so screen
          readers would otherwise hear it twice (#57). */}
      <img
        src={product.thumbUrl}
        alt=""
        className="aspect-square w-full object-cover"
      />
      <div className="p-3">
        <p className="text-sm text-stone-500">{product.category}</p>
        <h3 className="font-semibold">{product.name}</h3>
        <p className="mt-1 text-rose-600">{formatPrice(product.priceCents)}</p>
      </div>
    </Link>
  );
}

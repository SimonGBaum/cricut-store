// The "/admin/products" page (#47): every product, hidden ones too, so the
// shop owner can see what's for sale at a glance. Loads
// GET /api/admin/products. App.jsx wraps it in RequireAdmin.
// "Add product" and each "Edit" lead to the product form (#48). The
// Hide/Show button comes in #49.

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { apiGet } from "../../api.js";
import { formatPrice } from "../../formatPrice.js";
import ErrorMessage from "../../components/ErrorMessage.jsx";
import LoadingMessage from "../../components/LoadingMessage.jsx";

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Runs once when the page opens.
  useEffect(() => {
    apiGet("/api/admin/products")
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingMessage text="Loading products..." />;
  if (error) return <ErrorMessage what="the products" detail={error} />;

  // How many are hidden from the shop (isActive is false).
  const hiddenCount = products.filter((product) => !product.isActive).length;

  return (
    <div>
      <Link to="/admin" className="text-sm text-rose-600 underline">
        ← Shop admin
      </Link>
      <div className="mt-2 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Products</h1>
          <p className="text-stone-600">
            {products.length} {products.length === 1 ? "product" : "products"}
            {hiddenCount > 0 && `, ${hiddenCount} hidden`}
          </p>
        </div>
        <Link
          to="/admin/products/new"
          className="rounded bg-rose-600 px-4 py-2 text-white hover:bg-rose-700"
        >
          Add product
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="text-stone-600">No products yet. Add your first one.</p>
      ) : (
        // overflow-x-auto: on a phone the table scrolls sideways instead
        // of squashing every column.
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-stone-300 text-sm text-stone-500">
              <tr>
                <th scope="col" className="py-2 pr-4">
                  Photo
                </th>
                <th scope="col" className="py-2 pr-4">
                  Name
                </th>
                <th scope="col" className="py-2 pr-4">
                  Category
                </th>
                <th scope="col" className="py-2 pr-4 text-right">
                  Price
                </th>
                <th scope="col" className="py-2 pr-4">
                  Featured
                </th>
                <th scope="col" className="py-2 pr-4">
                  In the shop
                </th>
                <th scope="col" className="py-2">
                  {/* sr-only: screen readers hear "Actions", nobody sees it. */}
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {products.map((product) => (
                // Hidden products are grayed out, so they stand apart.
                <tr
                  key={product.id}
                  className={
                    product.isActive ? "" : "bg-stone-50 text-stone-500"
                  }
                >
                  <td className="py-2 pr-4">
                    {/* alt="" because the name is right beside it. */}
                    <img
                      src={product.thumbUrl}
                      alt=""
                      className="h-12 w-12 rounded border border-stone-200 object-cover"
                    />
                  </td>
                  <td className="py-2 pr-4 font-medium">{product.name}</td>
                  <td className="py-2 pr-4">{product.category}</td>
                  <td className="py-2 pr-4 text-right">
                    {formatPrice(product.priceCents)}
                  </td>
                  <td className="py-2 pr-4">
                    {product.isFeatured ? "Yes" : "No"}
                  </td>
                  <td className="py-2 pr-4">
                    {product.isActive ? (
                      <span className="rounded-full bg-green-50 px-2 py-0.5 text-sm font-medium text-green-800">
                        Visible
                      </span>
                    ) : (
                      <span className="rounded-full bg-stone-200 px-2 py-0.5 text-sm font-medium text-stone-700">
                        Hidden
                      </span>
                    )}
                  </td>
                  <td className="py-2 text-right">
                    {/* aria-label: screen readers hear "Edit Teacher
                        Tumbler", not just "Edit" for every row. */}
                    <Link
                      to={`/admin/products/${product.id}`}
                      aria-label={`Edit ${product.name}`}
                      className="text-rose-600 underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

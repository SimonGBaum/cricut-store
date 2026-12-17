// The "/admin" page (#46): the shop owner's starting point. App.jsx wraps
// it in RequireAdmin, so only admins ever see it. Each card links to one of
// her tools: products (#47-#49), orders (#51, #52) and photos (#87).

import { Link } from "react-router";
import { useAuth } from "../../context/AuthContext.jsx";
import { usePageTitle } from "../../usePageTitle.js";

// One card per tool. A new tool later is one more line here.
const SECTIONS = [
  {
    to: "/admin/products",
    title: "Products",
    text: "Add, edit, hide or show the things you sell.",
  },
  {
    to: "/admin/orders",
    title: "Orders",
    text: "See new orders and update their status.",
  },
  {
    to: "/admin/photos",
    title: "Photos",
    text: "Upload photos and manage the gallery.",
  },
];

export default function AdminHomePage() {
  usePageTitle("Admin");
  // RequireAdmin only draws this page for a logged-in admin, so user is
  // never null here.
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-3xl font-bold">Shop admin</h1>
      <p className="mt-1 mb-6 text-stone-600">
        Hi, {user.firstName}. What would you like to work on?
      </p>
      <ul className="grid gap-4 sm:grid-cols-3">
        {SECTIONS.map((section) => (
          <li key={section.to}>
            <Link
              to={section.to}
              className="block h-full rounded-lg border border-stone-200 p-6 hover:border-rose-300 hover:bg-rose-50"
            >
              <h2 className="text-xl font-semibold text-rose-600">
                {section.title}
              </h2>
              <p className="mt-1 text-stone-600">{section.text}</p>
            </Link>
          </li>
        ))}
      </ul>

      {/* Backups (#61). A plain link, not fetch(), so the browser shows its
          own download progress. The server checks she's an admin. */}
      <section className="mt-8 rounded-lg border border-stone-200 p-6">
        <h2 className="text-xl font-semibold">Backups</h2>
        <p className="mt-1 text-stone-600">
          Once a month, download a backup and save it somewhere other than this
          computer, like Google Drive or OneDrive. It has everything: products,
          orders, accounts and photos.
        </p>
        <a
          href="/api/admin/backup"
          className="mt-4 inline-block rounded bg-rose-600 px-4 py-2 text-white hover:bg-rose-700"
        >
          Download backup
        </a>
        <p className="mt-2 text-sm text-stone-500">
          With lots of photos it can take a minute. Keep the last 3 months.
        </p>
      </section>
    </div>
  );
}

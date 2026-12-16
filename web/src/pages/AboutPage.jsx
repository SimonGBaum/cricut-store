// Placeholder page for "/about". Wired up in App.jsx.
// Phase 7 of the roadmap (README section 14) builds the real page.

import { usePageTitle } from "../usePageTitle.js";

export default function AboutPage() {
  usePageTitle("About");
  return (
    <div>
      <h1 className="mb-4 text-3xl font-bold">About the Shop</h1>
      <p className="text-stone-500">
        TODO (Phase 7): her story, process photos, and contact info.
      </p>
    </div>
  );
}

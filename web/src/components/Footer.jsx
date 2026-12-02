// The simple footer at the bottom of every page. Shown by Layout.jsx.

export default function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-white py-6 text-center text-sm text-stone-500">
      © {new Date().getFullYear()} Cricut Craft Shop. Handmade with care.
    </footer>
  );
}

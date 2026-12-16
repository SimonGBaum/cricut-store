// The frame around every page: NavBar on top, Footer at the bottom, and the
// current page in between. App.jsx uses it as the parent route; React Router
// draws the matching page where <Outlet /> is.
//
// Two keyboard and screen reader helpers (#57):
//  - "Skip to main content" is the first thing Tab reaches on every page.
//    It's hidden (sr-only) until focused, and jumps past the nav into <main>.
//  - After moving to a new page, focus goes to <main>, so the next Tab starts
//    in the new page and screen readers start reading there.

import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router";
import Footer from "./Footer.jsx";
import NavBar from "./NavBar.jsx";

export default function Layout() {
  const mainRef = useRef(null);
  const { pathname } = useLocation();
  // The path focus was last moved for. Starts as the first page's path, so
  // the first page load leaves focus alone (the skip link stays first).
  const lastPath = useRef(pathname);

  // Runs when the path changes (a new page). ?category= and ?q= changes only
  // filter the page you're on, so they don't move focus.
  useEffect(() => {
    if (pathname === lastPath.current) return;
    lastPath.current = pathname;
    mainRef.current.focus();
  }, [pathname]);

  // preventDefault: move focus without adding "#main" to the URL.
  function skipToMain(event) {
    event.preventDefault();
    mainRef.current.focus();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        onClick={skipToMain}
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2 focus:text-rose-700 focus:shadow"
      >
        Skip to main content
      </a>
      <NavBar />
      {/* tabIndex={-1}: code can focus it, but Tab doesn't stop on it.
          outline-none: no focus ring around the whole page. */}
      <main
        id="main"
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 outline-none"
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

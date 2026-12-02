// The frame around every page: NavBar on top, Footer at the bottom, and the
// current page in between. App.jsx uses it as the parent route; React Router
// draws the matching page where <Outlet /> is.

import { Outlet } from "react-router";
import Footer from "./Footer.jsx";
import NavBar from "./NavBar.jsx";

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <NavBar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

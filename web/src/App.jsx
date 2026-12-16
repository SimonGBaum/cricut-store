// Every page route in one place. Rendered by main.jsx.
// Layout wraps all routes, so the NavBar and Footer show on every page.

import { Route, Routes } from "react-router";
import Layout from "./components/Layout.jsx";
import RequireLogin from "./components/RequireLogin.jsx";
import RequireAdmin from "./components/RequireAdmin.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import CheckoutPage from "./pages/CheckoutPage.jsx";
import FaqPage from "./pages/FaqPage.jsx";
import GalleryPage from "./pages/GalleryPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import OrderConfirmationPage from "./pages/OrderConfirmationPage.jsx";
import ProductPage from "./pages/ProductPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import SearchPage from "./pages/SearchPage.jsx";
import AdminHomePage from "./pages/admin/AdminHomePage.jsx";
import AdminProductsPage from "./pages/admin/AdminProductsPage.jsx";
import AdminProductFormPage from "./pages/admin/AdminProductFormPage.jsx";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage.jsx";
import AdminOrderPage from "./pages/admin/AdminOrderPage.jsx";
import AdminPhotosPage from "./pages/admin/AdminPhotosPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products/:id" element={<ProductPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        {/* Logged-in customers only (README section 9). RequireLogin sends
            everyone else to /login and brings them back afterward. */}
        <Route element={<RequireLogin />}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders/:id" element={<OrderConfirmationPage />} />
        </Route>
        {/* The shop owner's pages (Phase 6). RequireAdmin sends logged-out
            visitors to /login and shows customers a "shop owner only" note. */}
        <Route element={<RequireAdmin />}>
          <Route path="/admin" element={<AdminHomePage />} />
          <Route path="/admin/products" element={<AdminProductsPage />} />
          <Route
            path="/admin/products/new"
            element={<AdminProductFormPage />}
          />
          <Route
            path="/admin/products/:id"
            element={<AdminProductFormPage />}
          />
          <Route path="/admin/orders" element={<AdminOrdersPage />} />
          <Route path="/admin/orders/:id" element={<AdminOrderPage />} />
          <Route path="/admin/photos" element={<AdminPhotosPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

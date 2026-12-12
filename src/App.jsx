
import React, { useState, useEffect, useCallback } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import HomePage from "./pages/HomePage";
import MenuPage from "./pages/MenuPage";
import ProductsPage from "./pages/ProductsPage";
import BookingPage from "./pages/BookingPage";
import AdminPage from "./pages/AdminPage";
import { ToastProvider } from "./context/ToastContext";
import { CartProvider, useCart } from "./context/CartContext";
import OpeningAnimation from "./components/OpeningAnimation";

const PAGE_TO_PATH = {
  home: "/",
  menu: "/menu",
  products: "/products",
  booking: "/booking",
  admin: "/admin",
};

function getPageFromPath(pathname) {
  const clean = pathname.replace(/\/+$/, "") || "/";

  if (clean === "/menu") return "menu";
  if (clean === "/products") return "products";
  if (clean === "/booking") return "booking";
  if (clean === "/admin") return "admin";

  return "home";
}

function AppShell() {
  const [activePage, setActivePage] = useState(() =>
    getPageFromPath(window.location.pathname)
  );

  const [showOpening, setShowOpening] = useState(
    () => getPageFromPath(window.location.pathname) !== "admin"
  );

  const { totalItems, openCart } = useCart();

  const navigateTo = useCallback((pageId) => {
    const targetPath = PAGE_TO_PATH[pageId] || "/";

    if (window.location.pathname !== targetPath) {
      window.history.pushState({ page: pageId }, "", targetPath);
    }

    setActivePage(pageId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setActivePage(getPageFromPath(window.location.pathname));
    };

    window.addEventListener("popstate", handlePopState);

    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  if (activePage === "admin") {
    return <AdminPage onNavigate={navigateTo} />;
  }

  // Show ONLY the opening animation.
  // The actual website will mount after the animation completes.
  if (showOpening) {
    return (
      <OpeningAnimation
        onComplete={() => setShowOpening(false)}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#E2E4E6] text-[#2B1608]">
      <Navbar
        activePage={activePage}
        onNavigate={navigateTo}
        cartCount={totalItems}
        onOpenCart={openCart}
      />

      <main key={activePage} className="animate-page-enter flex-1">
        {activePage === "home" && <HomePage onNavigate={navigateTo} />}
        {activePage === "menu" && <MenuPage onNavigate={navigateTo} />}
        {activePage === "products" && <ProductsPage onNavigate={navigateTo} />}
        {activePage === "booking" && <BookingPage onNavigate={navigateTo} />}
      </main>

      <Footer onNavigate={navigateTo} />

      <CartDrawer onNavigateToMenu={() => navigateTo("menu")} />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <CartProvider>
        <AppShell />
      </CartProvider>
    </ToastProvider>
  );
}

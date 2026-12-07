import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import MenuPage from "./pages/MenuPage";
import ProductsPage from "./pages/ProductsPage";
import BookingPage from "./pages/BookingPage";

export default function App() {
  const [activePage, setActivePage] = useState("home");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activePage]);

  return (
    <div className="flex min-h-screen flex-col bg-[#E2E4E6] text-[#2B1608]">
      <Navbar activePage={activePage} onNavigate={setActivePage} />

      <main className="flex-1">
        {activePage === "home" && <HomePage onNavigate={setActivePage} />}
        {activePage === "menu" && <MenuPage onNavigate={setActivePage} />}
        {activePage === "products" && <ProductsPage onNavigate={setActivePage} />}
        {activePage === "booking" && <BookingPage onNavigate={setActivePage} />}
      </main>

      <Footer onNavigate={setActivePage} />
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { Menu, X, CalendarDays, ShoppingBag } from "lucide-react";
import BrandMark from "./BrandMark";
import "./Navbar.css";

const NAV_ITEMS = [
  { id: "home", path: "/", label: "Home" },
  { id: "menu", path: "/menu", label: "Menu & Prices" },
  { id: "products", path: "/products", label: "Products & Services" },
  { id: "booking", path: "/booking", label: "Reservations" },
];

export default function Navbar({
  activePage,
  onNavigate,
  cartCount = 0,
  onOpenCart,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && mobileOpen) {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const handleSelect = (pageId) => {
    onNavigate(pageId);
    setMobileOpen(false);
  };

  return (
    <header className="navbar-shell sticky top-0 z-40">
      <div className="navbar-inner mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">

        {/* Brand */}
        <button
          type="button"
          onClick={() => handleSelect("home")}
          className="group flex items-center gap-3 text-left"
          aria-label="Docs Coffee Home"
        >
          <BrandMark
            size={44}
            className="group-hover:scale-[1.03] group-hover:border-[#0F5278]"
          />

          <div>
           <span className="block text-2xl font-bold leading-none tracking-tight text-[#2C130B] normal-case">
  DOCS COFFEE
</span>
            <span className="mt-1 block text-[11px] font-semibold tracking-[0.18em] text-[#4A2413] uppercase">
              Kitchen &amp; Café
            </span>
          </div>
        </button>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`navbar-link relative py-1.5 text-sm font-semibold transition-colors duration-200 ${
                  isActive ? "active" : ""
                }`}
              >
                {item.label}
                <span className="navbar-link-indicator" />
              </button>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {typeof onOpenCart === "function" && (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Open Order Cart"
              className="navbar-cart relative inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Order</span>

              {cartCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#214371] px-1.5 text-[11px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSelect("booking")}
            className="navbar-reserve inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold shadow-sm transition-all duration-200"
          >
            <CalendarDays className="h-4 w-4" />
            Reserve a Table
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          {typeof onOpenCart === "function" && (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Open Order Cart"
              className="navbar-mobile-button relative inline-flex items-center justify-center rounded-lg p-2"
            >
              <ShoppingBag className="h-5 w-5" />

              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#214371] px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="navbar-mobile-button inline-flex items-center justify-center rounded-lg p-2"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        className={`navbar-mobile-drawer overflow-hidden transition-all duration-300 ease-out md:hidden ${
          mobileOpen
            ? "max-h-96 opacity-100"
            : "max-h-0 border-t-0 opacity-0"
        }`}
      >
        <div className="px-4 pt-3 pb-5">
          <nav
            aria-label="Mobile Navigation"
            className="flex flex-col space-y-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`navbar-mobile-link flex items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                    isActive ? "active" : ""
                  }`}
                >
                  <span>{item.label}</span>

                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#214371]" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-[#4A2413]/20 pt-4">
            <button
              type="button"
              onClick={() => handleSelect("booking")}
              className="navbar-reserve flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors"
            >
              <CalendarDays className="h-4 w-4" />
              Reserve a Table
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

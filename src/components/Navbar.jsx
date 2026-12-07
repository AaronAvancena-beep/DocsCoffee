import React, { useState, useEffect } from "react";
import { Menu, X, CalendarDays, ShoppingBag } from "lucide-react";
import BrandMark from "./BrandMark";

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
    <header className="sticky top-0 z-40 border-b border-[#D0D5DA] bg-[#FFFFFF]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Lockup */}
        <button
          type="button"
          onClick={() => handleSelect("home")}
          className="group flex items-center gap-3 text-left"
          aria-label="Doc’s Coffee Home"
        >
          <BrandMark
            size={44}
            className="group-hover:scale-[1.03] group-hover:border-[#0F5278]"
          />
          <div>
            <span className="font-editorial block text-2xl font-semibold leading-none tracking-tight text-[#2B1608]">
              Doc’s Coffee
            </span>
            <span className="mt-1 block text-[11px] font-medium tracking-[0.18em] text-[#7A5036] uppercase">
              Roastery &amp; Café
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
                className={`relative py-1.5 text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? "font-semibold text-[#0F5278]"
                    : "text-[#2B1608] hover:text-[#426680]"
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#0F5278] transition-all duration-200 ${
                    isActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
                  }`}
                />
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
              className="relative inline-flex items-center gap-2 rounded-full border border-[#426680] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#0F5278] transition-colors hover:border-[#0F5278] hover:bg-[#F5F6F7]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Order</span>
              {cartCount > 0 && (
                <span className="tabular-prices inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0F5278] px-1.5 text-[11px] font-bold text-[#FFFFFF]">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSelect("booking")}
            className="inline-flex items-center gap-2 rounded-full bg-[#0F5278] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] shadow-xs transition-all duration-200 hover:bg-[#426680]"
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
              className="relative inline-flex items-center justify-center rounded-lg border border-[#D0D5DA] bg-[#FFFFFF] p-2 text-[#0F5278] transition-colors hover:border-[#426680]"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="tabular-prices absolute -top-1.5 -right-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0F5278] px-1 text-[10px] font-bold text-[#FFFFFF]">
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
            className="inline-flex items-center justify-center rounded-lg border border-[#D0D5DA] bg-[#FFFFFF] p-2 text-[#2B1608] transition-colors hover:border-[#426680] hover:text-[#0F5278]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Smooth Mobile Drawer */}
      <div
        className={`overflow-hidden border-t border-[#D0D5DA] bg-[#FFFFFF] transition-all duration-300 ease-out md:hidden ${
          mobileOpen ? "max-h-96 opacity-100" : "max-h-0 border-t-0 opacity-0"
        }`}
      >
        <div className="px-4 pt-3 pb-5">
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#A8CBE0]/35 font-semibold text-[#0F5278]"
                      : "text-[#2B1608] hover:bg-[#F5F6F7] hover:text-[#426680]"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0F5278]" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-[#D0D5DA] pt-4">
            <button
              type="button"
              onClick={() => handleSelect("booking")}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0F5278] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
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
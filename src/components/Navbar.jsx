import React, { useState } from "react";
import { Menu, X, CalendarDays } from "lucide-react";
import BrandMark from "./BrandMark";

const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "menu", label: "Menu & Prices" },
  { id: "products", label: "Products & Services" },
  { id: "booking", label: "Reservations" },
];

export default function Navbar({ activePage, onNavigate }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (pageId) => {
    onNavigate(pageId);
    setMobileOpen(false);
  };

  return (
   <header
  className="sticky top-0 z-50 border-b border-[#D0D5DA] bg-cover bg-center"
  style={{ backgroundImage: "url('/header.png')" }}
>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Lockup */}
        <button
          type="button"
          onClick={() => handleSelect("home")}
          className="group flex items-center gap-3 text-left"
          aria-label="Docs Coffee Home"
        >
          <BrandMark
            size={44}
            className="group-hover:border-[#0F5278] group-hover:scale-[1.03]"
          />
          <div>
            <span className="font-editorial block text-2xl font-semibold leading-none tracking-tight text-[#2B1608]">
              Docs Coffee
            </span>
            <span className="mt-1 block text-[11px] font-medium tracking-[0.18em] text-[#7A5036] uppercase">
              Roastery &amp; Café
            </span>
          </div>
        </button>

        {/* Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
className={`rounded-full px-3 py-1.5 text-base font-bold tracking-wide font-editorial transition-all duration-200 ${
  isActive
    ? "bg-[#214371] text-white shadow-sm"
    : "bg-white/90 text-black hover:bg-[#8AA8C7] hover:text-white"
}`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#0F5278] transition-all duration-200 ${
                    isActive ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Desktop Primary CTA */}
        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={() => handleSelect("booking")}
            className="inline-flex items-center gap-2 rounded-full bg-[#0F5278] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] shadow-xs transition-all duration-200 hover:bg-[#426680]"
          >
            <CalendarDays className="h-4 w-4" />
            Reserve a Table
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex items-center justify-center rounded-lg border border-[#D0D5DA] bg-[#FFFFFF] p-2 text-[#2B1608] transition-colors hover:border-[#426680] hover:text-[#0F5278] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#D0D5DA] bg-[#FFFFFF] px-4 pt-3 pb-5 md:hidden">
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
                      ? "bg-[#A8CBE0]/35 text-[#0F5278] font-semibold"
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
      )}
    </header>
  );
}
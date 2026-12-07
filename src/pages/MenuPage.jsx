import React, { useState, useMemo } from "react";
import {
  Sparkles,
  Filter,
  CalendarDays,
  ShoppingBag,
  Info,
  RotateCcw,
} from "lucide-react";
import {
  MENU_CATEGORIES,
  DIETARY_FILTERS,
  DISPENSARY_ADDONS,
} from "../data/menuData";

export default function MenuPage({ onNavigate }) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDietary, setSelectedDietary] = useState("all");

  // Filter categories and items cleanly based on active tab and dietary selection
  const filteredCategories = useMemo(() => {
    return MENU_CATEGORIES.filter(
      (cat) => selectedCategory === "all" || cat.id === selectedCategory
    )
      .map((cat) => {
        const matchingItems =
          selectedDietary === "all"
            ? cat.items
            : cat.items.filter((item) => item.dietary.includes(selectedDietary));

        return {
          ...cat,
          items: matchingItems,
        };
      })
      .filter((cat) => cat.items.length > 0);
  }, [selectedCategory, selectedDietary]);

  const totalVisibleItems = useMemo(
    () =>
      filteredCategories.reduce((sum, category) => sum + category.items.length, 0),
    [filteredCategories]
  );

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedDietary("all");
  };

  return (
    <div className="w-full">
      {/* =====================================================================
          SECTION 1: EDITORIAL MENU HEADER (Cool Mist Grey #E2E4E6)
      ====================================================================== */}
      <section className="border-b border-[#D0D5DA] bg-[#E2E4E6] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#A8CBE0]/75 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-[#2B1608] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#0F5278]" />
              Seasonal Dispensary &amp; Bakery List
            </div>

            <h1 className="font-editorial mt-5 text-4xl font-semibold text-[#2B1608] sm:text-5xl lg:text-6xl">
              Menu &amp; Price List
            </h1>

            <div className="mx-auto mt-4 h-px w-16 bg-[#426680]" />

            <p className="mt-5 text-base leading-relaxed text-[#7A5036] sm:text-lg">
              Every espresso is dialed to refractometer targets each morning, and every pour-over is brewed to order. Prices listed in USD; alternative milks and decaf preparations are calibrated upon request.
            </p>
          </div>

          {/* =================================================================
              INTERACTIVE CATEGORY FILTER TABS (Doc's Navy Blue #0F5278 Active)
          ================================================================== */}
          <div className="mt-10 rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-4 shadow-2xs sm:p-5">
            {/* Primary Category Tabs */}
            <div
              role="tablist"
              aria-label="Menu Categories"
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "all"}
                onClick={() => setSelectedCategory("all")}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 sm:px-5 sm:py-2.5 sm:text-sm ${
                  selectedCategory === "all"
                    ? "bg-[#0F5278] text-[#FFFFFF] shadow-xs"
                    : "border border-[#D0D5DA] bg-[#F5F6F7] text-[#2B1608] hover:border-[#426680] hover:text-[#0F5278]"
                }`}
              >
                All Categories
              </button>

              {MENU_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 sm:px-5 sm:py-2.5 sm:text-sm ${
                      isActive
                        ? "bg-[#0F5278] text-[#FFFFFF] shadow-xs"
                        : "border border-[#D0D5DA] bg-[#F5F6F7] text-[#2B1608] hover:border-[#426680] hover:text-[#0F5278]"
                    }`}
                  >
                    {category.title}
                  </button>
                );
              })}
            </div>

            {/* Secondary Dietary Filter Bar & Item Counter */}
            <div className="mt-4 flex flex-col justify-between gap-3 border-t border-[#D0D5DA] pt-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A5036]">
                  <Filter className="h-3.5 w-3.5 text-[#426680]" />
                  Dietary:
                </span>

                {DIETARY_FILTERS.map((diet) => {
                  const isDietActive = selectedDietary === diet.id;
                  return (
                    <button
                      key={diet.id}
                      type="button"
                      onClick={() => setSelectedDietary(diet.id)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        isDietActive
                          ? "bg-[#0F5278] text-[#FFFFFF]"
                          : "bg-[#A8CBE0]/55 text-[#2B1608] hover:bg-[#A8CBE0]"
                      }`}
                    >
                      {diet.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 text-xs text-[#7A5036]">
                <span className="tabular-prices font-medium">
                  Showing <strong className="text-[#2B1608]">{totalVisibleItems}</strong>{" "}
                  {totalVisibleItems === 1 ? "selection" : "selections"}
                </span>

                {(selectedCategory !== "all" || selectedDietary !== "all") && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 font-semibold text-[#0F5278] transition-colors hover:text-[#426680]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: EDITORIAL MENU SHEETS (Soft Off-White #F5F6F7)
      ====================================================================== */}
      <section className="border-b border-[#D0D5DA] bg-[#F5F6F7] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl space-y-12 px-4 sm:px-6 lg:px-8">
          {filteredCategories.length === 0 ? (
            <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-12 text-center">
              <p className="font-editorial text-2xl font-semibold text-[#2B1608]">
                No menu items match both filters
              </p>
              <p className="mt-2 text-sm text-[#7A5036]">
                Try clearing your dietary selection or viewing all categories.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0F5278] px-6 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
              >
                <RotateCcw className="h-4 w-4" />
                Show Full Menu
              </button>
            </div>
          ) : (
            filteredCategories.map((category, idx) => (
              <section
                key={category.id}
                aria-labelledby={`heading-${category.id}`}
                className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs sm:p-10"
              >
                {/* Category Editorial Header */}
                <div className="flex flex-col justify-between gap-3 border-b border-[#D0D5DA] pb-6 md:flex-row md:items-end">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#426680] bg-[#F5F6F7] font-editorial text-xs font-semibold text-[#0F5278]">
                        0{idx + 1}
                      </span>
                      <span className="text-xs font-semibold tracking-[0.16em] text-[#7A5036] uppercase">
                        {category.serviceNote}
                      </span>
                    </div>

                    <h2
                      id={`heading-${category.id}`}
                      className="font-editorial mt-2 text-3xl font-semibold text-[#2B1608] sm:text-4xl"
                    >
                      {category.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#7A5036]">
                      {category.subtitle}
                    </p>
                  </div>

                  <div className="hidden text-right md:block">
                    <span className="text-[11px] font-semibold tracking-[0.18em] text-[#426680] uppercase">
                      Price List (USD)
                    </span>
                  </div>
                </div>

                {/* Editorial Price List Rows */}
                <ul className="divide-y divide-[#D0D5DA]">
                  {category.items.map((item) => (
                    <li
                      key={item.id}
                      className="group py-5 first:pt-6 last:pb-2 transition-colors"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-baseline sm:gap-6">
                        {/* Left Side: Name in Deep Espresso + Serving + Dotted Leader */}
                        <div className="flex flex-1 items-baseline gap-3">
                          <h3 className="font-editorial text-xl font-semibold text-[#2B1608] transition-colors group-hover:text-[#0F5278] sm:text-2xl">
                            {item.name}
                          </h3>

                          <span className="shrink-0 text-xs font-medium text-[#7A5036]">
                            · {item.serving}
                          </span>

                          {/* Subtle Slate Steel Blue editorial dot leader on desktop */}
                          <span
                            aria-hidden="true"
                            className="hidden flex-1 border-b border-dotted border-[#426680]/45 sm:block"
                          />
                        </div>

                        {/* Right Side: Aligned Tabular Price */}
                        <div className="flex items-center justify-between sm:justify-end">
                          <span className="text-xs font-medium text-[#7A5036] sm:hidden">
                            Price
                          </span>
                          <span className="tabular-prices rounded-lg border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-1 text-base font-bold text-[#2B1608]">
                            ${item.price}
                          </span>
                        </div>
                      </div>

                      {/* Tasting Notes in Roasted Mocha + Ice Sky Blue Dietary Pills */}
                      <div className="mt-2 flex flex-col justify-between gap-3 md:flex-row md:items-end">
                        <p className="max-w-3xl text-sm leading-relaxed text-[#7A5036]">
                          {item.notes}
                        </p>

                        {item.tags.length > 0 && (
                          <div className="flex shrink-0 flex-wrap gap-1.5">
                            {item.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-[#A8CBE0]/65 px-2.5 py-0.5 text-[11px] font-semibold text-[#2B1608]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}

          {/* =================================================================
              MILK CALIBRATION & DISPENSARY ADDITIONS CARD
          ================================================================== */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs sm:p-8 lg:col-span-7">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[#7A5036] uppercase">
                <Info className="h-4 w-4 text-[#0F5278]" />
                Calibration &amp; Customizations
              </div>
              <h3 className="font-editorial mt-2 text-2xl font-semibold text-[#2B1608]">
                Milk &amp; Extraction Adjustments
              </h3>
              <div className="mt-4 divide-y divide-[#D0D5DA]">
                {DISPENSARY_ADDONS.map((addon) => (
                  <div
                    key={addon.name}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <span className="font-medium text-[#2B1608]">{addon.name}</span>
                    <span className="tabular-prices font-semibold text-[#7A5036]">
                      {addon.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Cross-Navigation Card to Retail & Reservations */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#D0D5DA] bg-[#E2E4E6] p-6 sm:p-8 lg:col-span-5">
              <div>
                <span className="inline-block rounded-full bg-[#A8CBE0]/75 px-3 py-1 text-xs font-semibold text-[#2B1608]">
                  Brew at Home or Dine In
                </span>
                <h3 className="font-editorial mt-3 text-2xl font-semibold text-[#2B1608]">
                  Enjoyed a roast on bar today?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#7A5036]">
                  Take home freshly rested whole-bean bags roasted in-house or reserve a quiet window seat for a guided pour-over flight.
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col">
                <button
                  type="button"
                  onClick={() => onNavigate("booking")}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F5278] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
                >
                  <CalendarDays className="h-4 w-4" />
                  Reserve a Table
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate("products")}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#426680] bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#0F5278] transition-colors hover:border-[#0F5278] hover:bg-[#F5F6F7]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Explore Whole-Bean Roasts
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
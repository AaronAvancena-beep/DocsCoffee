import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Sparkles,
  Filter,
  CalendarDays,
  ShoppingBag,
  Info,
  RotateCcw,
  Plus,
  Minus,
  Star,
  AlertTriangle,
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { useCart } from "../context/CartContext";
import { MenuListSkeleton } from "../components/Skeletons";
import {
  MENU_CATEGORIES as FALLBACK_CATEGORIES,
  DIETARY_FILTERS,
  DISPENSARY_ADDONS,
} from "../data/menuData";

const CATEGORY_ORDER = [
  "Signature Espresso",
  "Hand-Poured Single Origins",
  "Cold Brews & Botanicals",
  "Artisanal Pastries & Brunch",
];

const CATEGORY_META = {
  "Signature Espresso": {
    subtitle:
      "Pulled on calibrated dual-boiler machines at 9 bars with precision-mineralized water",
    serviceNote: "Hot or Over Ice · Double Ristretto Standard",
  },
  "Hand-Poured Single Origins": {
    subtitle:
      "Brewed to order at 93°C through ceramic V60 or Kalita Wave for peak aromatic clarity",
    serviceNote: "10 oz Carafe · Brew Time 3:15",
  },
  "Cold Brews & Botanicals": {
    subtitle:
      "Slow-steeped extractions and ceremonial-grade botanical infusions served over crystal ice",
    serviceNote: "12 oz Glassware · Zero Refined Syrups",
  },
  "Artisanal Pastries & Brunch": {
    subtitle:
      "Baked each morning at 5:00 AM using cultured Normandy-style butter and organic stone-milled flour",
    serviceNote: "Served All Day Until Sold Out",
  },
};

function computeStockAvailability(menuItem) {
  if (!menuItem.is_available) {
    return { canOrder: false, maxServings: 0, reason: "Marked Unavailable" };
  }

  const recipes = menuItem.menu_item_recipes || [];
  if (recipes.length === 0) {
    return { canOrder: true, maxServings: Infinity, reason: null };
  }

  let minServings = Infinity;
  for (const row of recipes) {
    const inv = row.inventory_items;
    const req = Number(row.quantity_required || 0);
    if (!inv || req <= 0) continue;

    const stock = Number(inv.current_stock || 0);
    const possible = Math.floor(stock / req);
    if (possible < minServings) {
      minServings = possible;
    }
  }

  if (minServings <= 0) {
    return { canOrder: false, maxServings: 0, reason: "Ingredient Depleted" };
  }

  return { canOrder: true, maxServings: minServings, reason: null };
}

export default function MenuPage({ onNavigate }) {
  const {
    items: cartItems,
    addItem,
    updateQuantity,
    openCart,
    totalItems,
    menuRefreshTrigger,
  } = useCart();

  const [liveItems, setLiveItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDietary, setSelectedDietary] = useState("all");

  const fetchLiveMenu = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setUsingFallback(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("menu_items")
        .select(
          `
          id,
          name,
          category,
          description,
          price,
          tags,
          is_available,
          is_featured,
          created_at,
          menu_item_recipes (
            id,
            quantity_required,
            inventory_items (
              id,
              name,
              unit,
              current_stock
            )
          )
        `
        )
        .order("created_at", { ascending: true });

      if (error) throw error;

      if (!data || data.length === 0) {
        // Fallback if admin hasn't seeded database yet
        setUsingFallback(true);
        setLiveItems([]);
      } else {
        setUsingFallback(false);
        const enriched = data.map((item) => {
          const stockStatus = computeStockAvailability(item);
          return {
            ...item,
            canOrder: stockStatus.canOrder,
            maxServings: stockStatus.maxServings,
          };
        });
        setLiveItems(enriched);
      }
    } catch (err) {
      console.error("[Doc’s Coffee] Live menu fetch failed:", err);
      setUsingFallback(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveMenu();
  }, [fetchLiveMenu, menuRefreshTrigger]);

  // Normalize either live Supabase rows or static fallback into unified category groups
  const groupedCategories = useMemo(() => {
    if (usingFallback) {
      return FALLBACK_CATEGORIES.map((cat) => ({
        id: cat.id,
        title: cat.title,
        subtitle: cat.subtitle,
        serviceNote: cat.serviceNote,
        items: cat.items.map((item) => ({
          id: item.id,
          name: item.name,
          category: cat.title,
          price: Number(item.price),
          serving: item.serving,
          description: item.notes,
          tags: item.tags,
          is_featured: item.tags.includes("Signature"),
          canOrder: false, // Ordering requires live Supabase RPC
          isPreviewOnly: true,
        })),
      }));
    }

    const map = new Map();
    for (const item of liveItems) {
      const catName = item.category || "Specialty Offerings";
      if (!map.has(catName)) {
        const meta = CATEGORY_META[catName] || {
          subtitle: "Calibrated daily to order at the Doc’s Coffee dispensary bar",
          serviceNote: "Freshly Prepared",
        };
        map.set(catName, {
          id: catName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          title: catName,
          subtitle: meta.subtitle,
          serviceNote: meta.serviceNote,
          items: [],
        });
      }
      map.get(catName).items.push(item);
    }

    const allGroups = Array.from(map.values());
    allGroups.sort((a, b) => {
      const idxA = CATEGORY_ORDER.indexOf(a.title);
      const idxB = CATEGORY_ORDER.indexOf(b.title);
      if (idxA === -1 && idxB === -1) return a.title.localeCompare(b.title);
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });

    return allGroups;
  }, [liveItems, usingFallback]);

  // Filter by Category Tab & Dietary Pill
  const filteredCategories = useMemo(() => {
    return groupedCategories
      .filter(
        (cat) => selectedCategory === "all" || cat.id === selectedCategory
      )
      .map((cat) => {
        const matchingItems =
          selectedDietary === "all"
            ? cat.items
            : cat.items.filter((item) => {
                const lowerTags = (item.tags || []).map((t) => t.toLowerCase());
                if (selectedDietary === "v") return lowerTags.includes("v");
                if (selectedDietary === "gf") return lowerTags.includes("gf");
                if (selectedDietary === "oat")
                  return lowerTags.some((t) => t.includes("oat"));
                return true;
              });

        return {
          ...cat,
          items: matchingItems,
        };
      })
      .filter((cat) => cat.items.length > 0);
  }, [groupedCategories, selectedCategory, selectedDietary]);

  const totalVisibleItems = useMemo(
    () =>
      filteredCategories.reduce((sum, category) => sum + category.items.length, 0),
    [filteredCategories]
  );

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedDietary("all");
  };

  const getCartQuantity = (itemId) => {
    const found = cartItems.find((entry) => entry.id === itemId);
    return found ? found.quantity : 0;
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
              Live Dispensary &amp; Bakery Menu
            </div>

            <h1 className="font-editorial mt-5 text-4xl font-semibold text-[#2B1608] sm:text-5xl lg:text-6xl">
              Menu &amp; Price List
            </h1>

            <div className="mx-auto mt-4 h-px w-16 bg-[#426680]" />

            <p className="mt-5 text-base leading-relaxed text-[#7A5036] sm:text-lg">
              Every espresso is dialed to refractometer targets each morning, and every pour-over is brewed to order. Add available preparations directly to your dispensary order bag.
            </p>
          </div>

          {usingFallback && (
            <div className="mx-auto mt-6 flex max-w-2xl items-center justify-center gap-2 rounded-xl border border-[#426680]/40 bg-[#FFFFFF] px-4 py-2.5 text-xs text-[#2B1608]">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#0F5278]" />
              <span>
                Showing preview menu. Sign in at{" "}
                <button
                  type="button"
                  onClick={() => onNavigate("admin")}
                  className="font-semibold text-[#0F5278] underline"
                >
                  /admin
                </button>{" "}
                and click <strong>Seed Sample Café Data</strong> to enable live ordering and automatic inventory deduction.
              </span>
            </div>
          )}

          {/* =================================================================
              INTERACTIVE CATEGORY & DIETARY FILTER BAR
          ================================================================== */}
          <div className="mt-10 rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-4 shadow-2xs sm:p-5">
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

              {groupedCategories.map((category) => {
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

              <div className="flex items-center gap-4 text-xs text-[#7A5036]">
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

                {totalItems > 0 && (
                  <button
                    type="button"
                    onClick={openCart}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5278] px-3.5 py-1.5 font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    View Order ({totalItems})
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
          {loading ? (
            <>
              <MenuListSkeleton rows={4} />
              <MenuListSkeleton rows={4} />
            </>
          ) : filteredCategories.length === 0 ? (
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
                      Price &amp; Order
                    </span>
                  </div>
                </div>

                {/* Editorial Price List & Live Ordering Rows */}
                <ul className="divide-y divide-[#D0D5DA]">
                  {category.items.map((item) => {
                    const inCartQty = getCartQuantity(item.id);
                    const isSoldOut = !item.isPreviewOnly && !item.canOrder;
                    const isLowServings =
                      !isSoldOut &&
                      typeof item.maxServings === "number" &&
                      item.maxServings > 0 &&
                      item.maxServings <= 3;

                    return (
                      <li
                        key={item.id}
                        className={`group py-5 first:pt-6 last:pb-2 transition-opacity ${
                          isSoldOut ? "opacity-70" : ""
                        }`}
                      >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-baseline sm:gap-6">
                          {/* Left: Item Name + Featured/Sold Out Status + Dot Leader */}
                          <div className="flex flex-1 flex-wrap items-baseline gap-2.5">
                            <h3 className="font-editorial text-xl font-semibold text-[#2B1608] transition-colors group-hover:text-[#0F5278] sm:text-2xl">
                              {item.name}
                            </h3>

                            {item.is_featured && !isSoldOut && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#A8CBE0]/75 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#2B1608] uppercase">
                                <Star className="h-2.5 w-2.5 fill-[#0F5278] text-[#0F5278]" />
                                Featured
                              </span>
                            )}

                            {isSoldOut && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#7A5036]/40 bg-[#E2E4E6] px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#7A5036] uppercase">
                                Sold Out
                              </span>
                            )}

                            {isLowServings && (
                              <span className="tabular-prices rounded-full bg-[#A8CBE0]/65 px-2.5 py-0.5 text-[10px] font-semibold text-[#2B1608]">
                                {item.maxServings} left
                              </span>
                            )}

                            <span
                              aria-hidden="true"
                              className="hidden flex-1 border-b border-dotted border-[#426680]/45 sm:block"
                            />
                          </div>

                          {/* Right: Aligned Price + Add to Order Control */}
                          <div className="flex items-center justify-between gap-3 sm:justify-end">
                            <span className="tabular-prices rounded-lg border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-1 text-base font-bold text-[#2B1608]">
                              ${Number(item.price).toFixed(2)}
                            </span>

                            {!item.isPreviewOnly && (
                              <>
                                {isSoldOut ? (
                                  <button
                                    type="button"
                                    disabled
                                    className="cursor-not-allowed rounded-full border border-[#D0D5DA] bg-[#F5F6F7] px-4 py-1.5 text-xs font-semibold text-[#7A5036]"
                                  >
                                    Sold Out
                                  </button>
                                ) : inCartQty > 0 ? (
                                  <div className="inline-flex items-center rounded-full border border-[#0F5278] bg-[#F5F6F7] p-0.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateQuantity(item.id, inCartQty - 1)
                                      }
                                      aria-label={`Remove one ${item.name}`}
                                      className="flex h-7 w-7 items-center justify-center rounded-full text-[#0F5278] transition-colors hover:bg-[#FFFFFF]"
                                    >
                                      <Minus className="h-3.5 w-3.5" />
                                    </button>
                                    <span className="tabular-prices min-w-7 text-center text-xs font-bold text-[#2B1608]">
                                      {inCartQty}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => addItem(item)}
                                      aria-label={`Add another ${item.name}`}
                                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0F5278] text-[#FFFFFF] transition-colors hover:bg-[#426680]"
                                    >
                                      <Plus className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => addItem(item)}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5278] px-4 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
                                  >
                                    <Plus className="h-3.5 w-3.5" />
                                    Add to Order
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </div>

                        {/* Tasting Notes in Roasted Mocha + Ice Sky Blue Dietary Tags */}
                        <div className="mt-2 flex flex-col justify-between gap-3 md:flex-row md:items-end">
                          <p className="max-w-3xl text-sm leading-relaxed text-[#7A5036]">
                            {item.description}
                          </p>

                          {(item.tags || []).length > 0 && (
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
                    );
                  })}
                </ul>
              </section>
            ))
          )}

          {/* =================================================================
              MILK CALIBRATION & CROSS-NAVIGATION FOOTER CARDS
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
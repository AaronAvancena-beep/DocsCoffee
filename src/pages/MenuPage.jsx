import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Sparkles,
  Filter,
  CalendarDays,
  ShoppingBag,
  RotateCcw,
  Plus,
  Minus,
  Star,
  AlertTriangle,
  ShieldAlert,
  Coffee,
  ArrowUpRight,
  Smartphone,
  Nfc,
  Clock,
} from "lucide-react";

import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { useCart } from "../context/CartContext";
import { MenuListSkeleton } from "../components/Skeletons";

import "./MenuPage.css";

const CATEGORY_ORDER = [
  "Espresso",
  "Matcha Series",
  "Frappuccino",
  "Non Coffee Frappe",
  "Add Ons",
  "Appetizers",
  "Main Course",
  "Refreshers",
];

const CATEGORY_META = {
  Espresso: {
    subtitle: "Your favorite espresso-based coffee selections.",
    serviceNote: "Drinks & Coffee",
  },
  "Matcha Series": {
    subtitle: "Smooth, creamy matcha drinks for every craving.",
    serviceNote: "Drinks & Coffee",
  },
  Frappuccino: {
    subtitle: "Blended coffee favorites, made for a refreshing treat.",
    serviceNote: "Drinks & Coffee",
  },
  "Non Coffee Frappe": {
    subtitle: "Delicious blended drinks without the coffee.",
    serviceNote: "Drinks & Coffee",
  },
  "Add Ons": {
    subtitle: "Add a little something extra to your favorite drink.",
    serviceNote: "Drinks & Coffee",
  },
  Appetizers: {
    subtitle: "Small bites and delicious snacks to enjoy.",
    serviceNote: "Food & Refreshers",
  },
  "Main Course": {
    subtitle: "Satisfying meals for your everyday cravings.",
    serviceNote: "Food & Refreshers",
  },
  Refreshers: {
    subtitle: "Cool and refreshing drinks for any time of the day.",
    serviceNote: "Food & Refreshers",
  },
};

const categoryColors = [
  "menu-card--navy",
  "menu-card--cornflower",
  "menu-card--caramel",
  "menu-card--espresso",
  "menu-card--cement",
];

function computeStockAvailability(menuItem) {
  if (!menuItem.is_available) {
    return {
      canOrder: false,
      maxServings: 0,
      reason: "Marked Unavailable",
    };
  }

  const recipes = menuItem.menu_item_recipes || [];

  if (recipes.length === 0) {
    return {
      canOrder: true,
      maxServings: Infinity,
      reason: null,
    };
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
    return {
      canOrder: false,
      maxServings: 0,
      reason: "Ingredient Depleted",
    };
  }

  return {
    canOrder: true,
    maxServings: minServings,
    reason: null,
  };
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
  const [fetchError, setFetchError] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [excludedAllergens, setExcludedAllergens] = useState([]);

  // FETCH LIVE MENU FROM SUPABASE
  const fetchLiveMenu = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      console.error("[Doc's Coffee] Supabase is not configured.");

      setLiveItems([]);
      setUsingFallback(false);
      setFetchError(true);
      setLoading(false);

      return;
    }

    setLoading(true);
    setFetchError(false);

    try {
      const { data, error } = await supabase
        .from("menu_items")
        .select(`
          id,
          name,
          category,
          description,
          price,
          tags,
          allergens,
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
        `)
        .order("created_at", { ascending: true });

      if (error) {
        throw error;
      }

      if (!data || data.length === 0) {
        setLiveItems([]);
        setUsingFallback(false);
        setFetchError(false);
        return;
      }

      const enriched = data.map((item) => {
        const stockStatus = computeStockAvailability(item);

        return {
          ...item,
          id: String(item.id),
          name: item.name || "Unnamed Item",
          category: (item.category || "Other Offerings").trim(),
          price: Number(item.price) || 0,
          description: item.description || "",
          tags: Array.isArray(item.tags) ? item.tags : [],
          allergens: Array.isArray(item.allergens) ? item.allergens : [],
          is_featured: Boolean(item.is_featured),
          is_available: item.is_available !== false,
          canOrder: stockStatus.canOrder,
          maxServings: stockStatus.maxServings,
        };
      });

      setLiveItems(enriched);
      setUsingFallback(false);
      setFetchError(false);
    } catch (err) {
      console.error("[Doc's Coffee] Live menu fetch failed:", err);

      setLiveItems([]);
      setUsingFallback(false);
      setFetchError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveMenu();
  }, [fetchLiveMenu, menuRefreshTrigger]);

  // COLLECT DISTINCT ALLERGENS PRESENT ON MENU
  const availableAllergens = useMemo(() => {
    const set = new Set();
    liveItems.forEach((item) => {
      (item.allergens || []).forEach((allergen) => {
        const clean = String(allergen || "").trim();
        if (clean) set.add(clean);
      });
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [liveItems]);

  const toggleExcludedAllergen = (allergen) => {
    setExcludedAllergens((prev) =>
      prev.includes(allergen)
        ? prev.filter((a) => a !== allergen)
        : [...prev, allergen]
    );
  };

  // APPLY ALLERGEN EXCLUSION BEFORE GROUPING
  const allergenSafeItems = useMemo(() => {
    if (excludedAllergens.length === 0) return liveItems;
    const blocked = new Set(excludedAllergens.map((a) => a.toLowerCase()));
    return liveItems.filter(
      (item) =>
        !(item.allergens || []).some((a) => blocked.has(a.toLowerCase()))
    );
  }, [liveItems, excludedAllergens]);

  // GROUP LIVE SUPABASE MENU ITEMS
  const groupedCategories = useMemo(() => {
    if (!allergenSafeItems || allergenSafeItems.length === 0) {
      return [];
    }

    const map = new Map();

    for (const item of allergenSafeItems) {
      const catName = (item.category || "Other Offerings").trim();

      if (!map.has(catName)) {
        const meta = CATEGORY_META[catName] || {
          subtitle: "Explore the selections available at Doc's Coffee.",
          serviceNote: "Freshly Prepared",
        };

        map.set(catName, {
          id: catName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          group: meta.serviceNote,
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

      if (idxA === -1 && idxB === -1) {
        return a.title.localeCompare(b.title);
      }

      if (idxA === -1) return 1;
      if (idxB === -1) return -1;

      return idxA - idxB;
    });

    return allGroups;
  }, [allergenSafeItems]);

  // FILTER CATEGORIES
  const filteredCategories = useMemo(() => {
    return groupedCategories.filter(
      (cat) => selectedCategory === "all" || cat.id === selectedCategory
    );
  }, [groupedCategories, selectedCategory]);

  const totalVisibleItems = useMemo(
    () =>
      filteredCategories.reduce(
        (sum, category) => sum + category.items.length,
        0
      ),
    [filteredCategories]
  );

  const hasActiveFilters =
    selectedCategory !== "all" || excludedAllergens.length > 0;

  const resetFilters = () => {
    setSelectedCategory("all");
    setExcludedAllergens([]);
  };

  const getCartQuantity = (itemId) => {
    const found = cartItems.find(
      (entry) => String(entry.id) === String(itemId)
    );

    return found ? found.quantity : 0;
  };

  return (
    <main className="menu-page">
      {/* HERO */}
      <section className="menu-hero">
        <div className="menu-hero__decoration menu-hero__decoration--one" />
        <div className="menu-hero__decoration menu-hero__decoration--two" />

        <div className="menu-container menu-hero__grid">
          <div className="menu-hero__content">
            <div className="menu-eyebrow">
              <Sparkles size={16} />
              A little something for everyone
            </div>

            <p className="menu-kicker">
              Welcome to the good side of coffee
            </p>

            <h1 className="menu-hero__title">
              Good food.
              <br />
              <span>Great</span> coffee.
            </h1>

            <p className="menu-hero__description">
              Your cravings called. Browse our menu and find your
              new favorite coffee, drinks, and bites.
            </p>

            <div className="menu-hero__actions">
              <a
                href="#browse-menu"
                className="menu-button menu-button--primary"
              >
                Explore the Menu
                <ArrowUpRight size={17} />
              </a>

              <span className="menu-hero__secondary">
                <Coffee size={18} />
                Made for coffee lovers
              </span>
            </div>
          </div>

          <div className="menu-hero__visual">
            <div className="menu-hero__orb menu-hero__orb--top" />
            <div className="menu-hero__orb menu-hero__orb--bottom" />

            <div className="menu-feature-card">
              <div className="menu-feature-card__inner">
                <div className="menu-feature-card__top">
                  <span>Doc's pick</span>
                  <Star size={22} fill="currentColor" />
                </div>

                <div className="menu-feature-card__coffee">
                  <div>
                    <Coffee size={68} strokeWidth={1.4} />
                  </div>
                </div>

                <p className="menu-feature-card__kicker">
                  Take a little break
                </p>

                <h2>Sip. Smile. Repeat.</h2>

                <p>There's always time for good coffee.</p>
              </div>
            </div>

            <div className="menu-floating-note">
              Your happy place ☕
            </div>
          </div>
        </div>
      </section>

      {/* COLOR STRIP */}
      <div className="menu-color-strip">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* CATEGORY & ALLERGEN FILTERS */}
      <section id="browse-menu" className="menu-filter-section">
        <div className="menu-container">
          <div className="menu-section-heading">
            <div>
              <p className="menu-section-kicker">
                Find your favorite
              </p>
              <h2>What's on your mind?</h2>
            </div>

            <span>Browse our selections</span>
          </div>

          <div className="menu-filter-panel">
            <div className="menu-filter-panel__label">
              <Filter size={18} />
              Menu Categories
            </div>

            <div
              role="tablist"
              aria-label="Menu Categories"
              className="menu-filter-buttons"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "all"}
                onClick={() => setSelectedCategory("all")}
                className={`menu-filter-pill ${
                  selectedCategory === "all" ? "is-active" : ""
                }`}
              >
                Everything
              </button>

              {groupedCategories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`menu-filter-pill ${
                    selectedCategory === category.id ? "is-active" : ""
                  }`}
                >
                  {category.title}
                </button>
              ))}
            </div>

            {/* ALLERGEN EXCLUSION FILTER */}
            {availableAllergens.length > 0 && (
              <div
                style={{
                  marginTop: "14px",
                  paddingTop: "14px",
                  borderTop: "1px solid rgba(43, 22, 8, 0.1)",
                }}
              >
                <div
                  className="menu-filter-panel__label"
                  style={{ marginBottom: "8px", color: "#9A3412" }}
                >
                  <ShieldAlert size={16} />
                  Exclude Allergens
                </div>

                <div className="menu-filter-buttons">
                  {availableAllergens.map((allergen) => {
                    const isExcluded = excludedAllergens.includes(allergen);
                    return (
                      <button
                        key={allergen}
                        type="button"
                        aria-pressed={isExcluded}
                        onClick={() => toggleExcludedAllergen(allergen)}
                        className="menu-filter-pill"
                        style={
                          isExcluded
                            ? {
                                backgroundColor: "#9A3412",
                                borderColor: "#9A3412",
                                color: "#FFFFFF",
                              }
                            : {
                                backgroundColor: "#FFF7ED",
                                borderColor: "#FDBA74",
                                color: "#9A3412",
                              }
                        }
                      >
                        {isExcluded ? `✕ No ${allergen}` : `No ${allergen}`}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="menu-filter-panel__bottom">
              <div className="menu-filter-status">
                <span>
                  <strong>{totalVisibleItems}</strong>{" "}
                  {totalVisibleItems === 1 ? "item" : "items"} found
                </span>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="menu-reset-button"
                  >
                    <RotateCcw size={14} />
                    Reset
                  </button>
                )}

                {totalItems > 0 && (
                  <button
                    type="button"
                    onClick={openCart}
                    className="menu-cart-button"
                  >
                    <ShoppingBag size={15} />
                    View Order ({totalItems})
                  </button>
                )}
              </div>
            </div>
          </div>

          {fetchError && !loading && (
            <div className="menu-fallback-notice">
              <AlertTriangle size={17} />
              <span>
                We couldn't load the menu right now. Please try
                again in a moment.
              </span>

              <button
                type="button"
                onClick={fetchLiveMenu}
                className="menu-reset-button"
              >
                <RotateCcw size={14} />
                Retry
              </button>
            </div>
          )}
        </div>
      </section>

      {/* MENU LIST + NFC SIDE PANEL */}
      <section className="menu-content-section">
        <div className="menu-container">
          <div className="menu-content-layout">
            {/* MENU CATEGORY CARDS */}
            <div className="menu-category-list">
              {loading ? (
                <>
                  <MenuListSkeleton rows={4} />
                  <MenuListSkeleton rows={4} />
                </>
              ) : filteredCategories.length === 0 ? (
                <div className="menu-empty-state">
                  <Coffee size={38} />

                  <h2>
                    {fetchError
                      ? "Menu temporarily unavailable"
                      : excludedAllergens.length > 0
                        ? "No matching allergen-free items"
                        : "No menu items available yet"}
                  </h2>

                  <p>
                    {fetchError
                      ? "Please check your connection and try again."
                      : excludedAllergens.length > 0
                        ? "Try removing one of your excluded allergen filters to see more options."
                        : "Our menu is being updated. Please check back soon."}
                  </p>

                  {fetchError && (
                    <button
                      type="button"
                      onClick={fetchLiveMenu}
                      className="menu-button menu-button--primary"
                    >
                      Try again
                    </button>
                  )}

                  {!fetchError && hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="menu-button menu-button--primary"
                    >
                      Show everything
                    </button>
                  )}
                </div>
              ) : (
                filteredCategories.map((category, idx) => {
                  const originalIndex = groupedCategories.findIndex(
                    (item) => item.id === category.id
                  );

                  const colorClass =
                    categoryColors[originalIndex % categoryColors.length];

                  return (
                    <section
                      key={category.id}
                      aria-labelledby={`heading-${category.id}`}
                      className={`menu-category-card ${colorClass}`}
                    >
                      <div className="menu-category-card__header">
                        <div className="menu-category-card__decoration menu-category-card__decoration--one" />
                        <div className="menu-category-card__decoration menu-category-card__decoration--two" />

                        <div className="menu-category-card__header-content">
                          <div>
                            <div className="menu-category-card__meta">
                              <span className="menu-category-card__number">
                                {String(idx + 1).padStart(2, "0")}
                              </span>

                              <span>
                                {category.group || category.serviceNote}
                              </span>
                            </div>

                            <h2 id={`heading-${category.id}`}>
                              {category.title}
                            </h2>

                            <p>{category.subtitle}</p>
                          </div>

                          <span className="menu-category-card__count">
                            {category.items.length} selections
                          </span>
                        </div>
                      </div>

                      <div className="menu-category-card__body">
                        <ul>
                          {category.items.map((item, itemIndex) => {
                            const inCartQty = getCartQuantity(item.id);
                            const isSoldOut = !item.canOrder;
                            const isLowServings =
                              !isSoldOut &&
                              typeof item.maxServings === "number" &&
                              item.maxServings > 0 &&
                              item.maxServings <= 3;

                            const hasDetails =
                              Boolean(item.description) ||
                              (item.tags || []).length > 0 ||
                              (item.allergens || []).length > 0;

                            return (
                              <li
                                key={item.id}
                                className={`menu-item ${
                                  isSoldOut ? "is-sold-out" : ""
                                }`}
                              >
                                <div className="menu-item__main">
                                  <div className="menu-item__identity">
                                    <span className="menu-item__number">
                                      {String(itemIndex + 1).padStart(2, "0")}
                                    </span>

                                    <div>
                                      <div className="menu-item__title-row">
                                        <h3>{item.name}</h3>

                                        {item.is_featured && !isSoldOut && (
                                          <span className="menu-status menu-status--featured">
                                            <Star
                                              size={11}
                                              fill="currentColor"
                                            />
                                            Featured
                                          </span>
                                        )}

                                        {isSoldOut && (
                                          <span className="menu-status menu-status--sold">
                                            Sold Out
                                          </span>
                                        )}

                                        {isLowServings && (
                                          <span className="menu-status menu-status--low">
                                            {item.maxServings} left
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="menu-item__purchase">
                                    <span className="menu-item__price">
                                      ₱{Number(item.price).toFixed(2)}
                                    </span>

                                    {isSoldOut ? (
                                      <button
                                        type="button"
                                        disabled
                                        className="menu-add-button is-disabled"
                                      >
                                        Sold Out
                                      </button>
                                    ) : inCartQty > 0 ? (
                                      <div className="menu-quantity-control">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            updateQuantity(
                                              item.id,
                                              inCartQty - 1
                                            )
                                          }
                                          aria-label={`Remove one ${item.name}`}
                                        >
                                          <Minus size={14} />
                                        </button>

                                        <span>{inCartQty}</span>

                                        <button
                                          type="button"
                                          onClick={() => addItem(item)}
                                          aria-label={`Add another ${item.name}`}
                                        >
                                          <Plus size={14} />
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => addItem(item)}
                                        className="menu-add-button"
                                      >
                                        <Plus size={14} />
                                        Add
                                      </button>
                                    )}
                                  </div>
                                </div>

                                {hasDetails && (
                                  <div className="menu-item__details">
                                    {item.description && (
                                      <p>{item.description}</p>
                                    )}

                                    {(item.allergens || []).length > 0 && (
                                      <div
                                        className="menu-item__allergens"
                                        style={{
                                          display: "flex",
                                          flexWrap: "wrap",
                                          alignItems: "center",
                                          gap: "6px",
                                          marginTop: item.description
                                            ? "8px"
                                            : "0",
                                        }}
                                      >
                                        <span
                                          style={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: "4px",
                                            fontSize: "11px",
                                            fontWeight: 700,
                                            textTransform: "uppercase",
                                            letterSpacing: "0.04em",
                                            color: "#9A3412",
                                          }}
                                        >
                                          <ShieldAlert size={13} />
                                          Contains:
                                        </span>

                                        {item.allergens.map((allergen) => (
                                          <span
                                            key={allergen}
                                            style={{
                                              display: "inline-flex",
                                              alignItems: "center",
                                              borderRadius: "999px",
                                              border: "1px solid #FDBA74",
                                              backgroundColor: "#FFF7ED",
                                              color: "#9A3412",
                                              padding: "2px 9px",
                                              fontSize: "11px",
                                              fontWeight: 600,
                                            }}
                                          >
                                            {allergen}
                                          </span>
                                        ))}
                                      </div>
                                    )}

                                    {(item.tags || []).length > 0 && (
                                      <div className="menu-item__tags">
                                        {item.tags.map((tag) => (
                                          <span key={tag}>{tag}</span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </section>
                  );
                })
              )}
            </div>

            {/* NFC SIDE PANEL */}
            <aside className="menu-nfc-sidebar">
              <div className="menu-nfc-card">
                <div className="menu-nfc-card__top">
                  <span className="menu-nfc-card__badge">
                    <Sparkles size={13} />
                    Easy access
                  </span>

                  <Nfc size={27} />
                </div>

                <div className="menu-nfc-card__visual">
                  <div className="menu-nfc-card__phone">
                    <div className="menu-nfc-card__phone-speaker" />
                    <Smartphone size={47} strokeWidth={1.5} />

                    <div className="menu-nfc-card__phone-waves">
                      <Nfc size={28} />
                    </div>
                  </div>

                  <div className="menu-nfc-card__orbit menu-nfc-card__orbit--one" />
                  <div className="menu-nfc-card__orbit menu-nfc-card__orbit--two" />
                </div>

                <p className="menu-nfc-card__eyebrow">
                  Tap. Browse. Enjoy.
                </p>

                <h2>Your menu, just a tap away.</h2>

                <p className="menu-nfc-card__description">
                  Use your phone to tap the NFC display in-store
                  and access the digital menu with ease.
                </p>

                <div className="menu-nfc-card__divider" />

                <div className="menu-nfc-card__feature">
                  <span>
                    <Smartphone size={17} />
                  </span>

                  <div>
                    <strong>Tap with your phone</strong>
                    <small>Quick and convenient access</small>
                  </div>
                </div>

                <div className="menu-nfc-card__feature">
                  <span>
                    <Coffee size={17} />
                  </span>

                  <div>
                    <strong>Explore the selections</strong>
                    <small>Find something you'll love</small>
                  </div>
                </div>

                <div className="menu-nfc-card__bottom">
                  <span>DOC'S COFFEE + KITCHEN</span>
                  <Coffee size={19} />
                </div>
              </div>

              <div className="menu-sidebar-note">
                <Clock size={18} />

                <div>
                  <strong>Take your time.</strong>
                  <p>Good coffee is always worth the pause.</p>
                </div>
              </div>
            </aside>
          </div>

          {/* HOURS + CTA */}
          <div className="menu-bottom-grid">
            <div className="menu-extras-card">
              <div className="menu-extras-card__decoration" />

              <div className="menu-bottom-card__content">
                <div className="menu-bottom-eyebrow">
                  <Clock size={17} />
                  Visit us
                </div>

                <h2>
                  Good coffee,
                  <br />
                  any day of the week.
                </h2>

                <div className="menu-extras-list">
                  <div>
                    <span>Open Everyday</span>
                    <strong>08:00 AM – 9:00 PM</strong>
                  </div>

                  <div>
                    <span>Phone</span>
                    <strong>+63 969 074 4874</strong>
                  </div>

                  <div>
                    <span>Email</span>
                    <strong>docscoffee75@gmail.com</strong>
                  </div>

                  <div>
                    <span>Facebook</span>
                    <strong>docscoffee+kitchen</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="menu-cta-card">
              <div className="menu-cta-card__decoration" />

              <div className="menu-bottom-card__content">
                <span className="menu-cta-badge">
                  <Star size={14} fill="currentColor" />
                  Your café moment awaits
                </span>

                <h2>
                  Stay for a while.
                  <br />
                  Make it a date.
                </h2>

                <p>
                  Good coffee tastes even better when shared.
                  Come visit, bring your favorite people, and
                  make yourself at home.
                </p>

                <div className="menu-cta-actions">
                  <button
                    type="button"
                    onClick={() => onNavigate("booking")}
                    className="menu-button menu-button--dark"
                  >
                    <CalendarDays size={17} />
                    Reserve a Table
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate("products")}
                    className="menu-button menu-button--outline"
                  >
                    <ShoppingBag size={17} />
                    Explore Products
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER COLOR ACCENT */}
      <div className="menu-footer-strip">
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
    </main>
  );
}
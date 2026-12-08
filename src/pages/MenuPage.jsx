
import React, { useState, useMemo } from "react";
import {
  Sparkles,
  Filter,
  CalendarDays,
  ShoppingBag,
  Info,
  RotateCcw,
  Coffee,
  ArrowUpRight,
  Star,
} from "lucide-react";

import {
  MENU_CATEGORIES,
  DIETARY_FILTERS,
  DISPENSARY_ADDONS,
} from "../data/menuData";

const categoryStyles = [
  {
    header: "bg-[#214371] text-[#F3F1EC]",
    number: "bg-[#8AA8C7] text-[#214371]",
    body: "bg-[#F3F1EC]",
    price: "bg-[#8AA8C7] text-[#214371]",
    tag: "bg-[#E2E2E6] text-[#3B587A]",
  },
  {
    header: "bg-[#8AA8C7] text-[#214371]",
    number: "bg-[#F3F1EC] text-[#214371]",
    body: "bg-[#D5D8DC]",
    price: "bg-[#214371] text-white",
    tag: "bg-[#F3F1EC] text-[#214371]",
  },
  {
    header: "bg-[#3B587A] text-[#F3F1EC]",
    number: "bg-[#597899] text-white",
    body: "bg-[#F3F1EC]",
    price: "bg-[#4A2413] text-[#F3F1EC]",
    tag: "bg-[#8AA8C7] text-[#214371]",
  },
  {
    header: "bg-[#4A2413] text-[#F3F1EC]",
    number: "bg-[#8AA8C7] text-[#214371]",
    body: "bg-[#D5D8DC]",
    price: "bg-[#214371] text-white",
    tag: "bg-[#F3F1EC] text-[#4A2413]",
  },
];

export default function MenuPage({ onNavigate }) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDietary, setSelectedDietary] = useState("all");

  const filteredCategories = useMemo(() => {
    return MENU_CATEGORIES.filter(
      (cat) => selectedCategory === "all" || cat.id === selectedCategory
    )
      .map((cat) => {
        const matchingItems =
          selectedDietary === "all"
            ? cat.items
            : cat.items.filter((item) =>
                item.dietary.includes(selectedDietary)
              );

        return { ...cat, items: matchingItems };
      })
      .filter((cat) => cat.items.length > 0);
  }, [selectedCategory, selectedDietary]);

  const totalVisibleItems = useMemo(
    () =>
      filteredCategories.reduce(
        (sum, category) => sum + category.items.length,
        0
      ),
    [filteredCategories]
  );

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedDietary("all");
  };

  return (
    <main className="w-full overflow-hidden bg-[#F3F1EC] text-[#2C130B]">

      {/* HERO */}
      <section className="relative bg-[#F3F1EC] px-5 pb-14 pt-14 sm:px-8 sm:pb-20 sm:pt-20">
        <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-[#8AA8C7]/35" />
        <div className="pointer-events-none absolute -bottom-16 left-[-70px] h-56 w-56 rounded-full bg-[#D5D8DC]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-[1.15fr_0.85fr]">

          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full bg-[#8AA8C7] px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#214371]">
              <Sparkles size={15} />
              A little something for everyone
            </div>

            <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-[#597899]">
              Welcome to the good side of coffee
            </p>

            <h1 className="font-editorial text-6xl font-bold leading-[0.98] tracking-tight text-[#214371] sm:text-7xl lg:text-8xl">
              Good food.
              <br />
              <span className="text-[#8AA8C7]">Great</span>{" "}
              coffee.
            </h1>

            <p className="mt-7 max-w-lg text-base leading-relaxed text-[#4A2413] sm:text-lg">
              Your cravings called. Browse our menu and find your new
              favorite coffee, drinks, and bites.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#browse-menu"
                className="inline-flex items-center gap-2 rounded-full bg-[#214371] px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#3B587A]"
              >
                Explore the Menu
                <ArrowUpRight size={17} />
              </a>

              <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#8AA8C7] px-5 py-3 text-sm font-semibold text-[#214371]">
                <Coffee size={17} />
                Made for coffee lovers
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -right-3 -top-4 h-28 w-28 rounded-full bg-[#597899]" />
            <div className="absolute -bottom-5 -left-5 h-28 w-28 rounded-full bg-[#4A2413]" />

            <div className="relative rotate-2 rounded-[2.5rem] bg-[#214371] p-5 shadow-2xl sm:p-7">
              <div className="rounded-[2rem] border border-white/20 bg-[#3B587A] p-7 sm:p-9">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#8AA8C7] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#214371]">
                    Doc's pick
                  </span>
                  <Star className="fill-[#8AA8C7] text-[#8AA8C7]" />
                </div>

                <div className="my-10 flex justify-center">
                  <div className="flex h-44 w-44 items-center justify-center rounded-full bg-[#8AA8C7] shadow-inner">
                    <div className="flex h-32 w-32 items-center justify-center rounded-full bg-[#F3F1EC]">
                      <Coffee size={65} strokeWidth={1.3} className="text-[#4A2413]" />
                    </div>
                  </div>
                </div>

                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8AA8C7]">
                  Take a little break
                </p>
                <h2 className="font-editorial mt-2 text-3xl font-bold text-[#F3F1EC]">
                  Sip. Smile. Repeat.
                </h2>
                <p className="mt-3 text-sm text-[#F3F1EC]/75">
                  There's always time for good coffee.
                </p>
              </div>
            </div>

            <div className="absolute -right-5 bottom-10 rotate-6 rounded-2xl bg-[#D5D8DC] px-4 py-3 shadow-lg">
              <span className="text-sm font-bold text-[#214371]">
                Your happy place ☕
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* COLOR STRIP */}
      <div className="grid h-3 grid-cols-5">
        <div className="bg-[#214371]" />
        <div className="bg-[#597899]" />
        <div className="bg-[#8AA8C7]" />
        <div className="bg-[#4A2413]" />
        <div className="bg-[#D5D8DC]" />
      </div>

      {/* FILTERS */}
      <section id="browse-menu" className="bg-[#214371] px-4 py-12 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8AA8C7]">
                Find your favorite
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-bold text-[#F3F1EC] sm:text-4xl">
                What's on your mind?
              </h2>
            </div>
            <span className="text-sm text-[#F3F1EC]/70">
              Browse our selections
            </span>
          </div>

          <div className="rounded-3xl bg-[#3B587A] p-5 shadow-xl sm:p-7">
            <div className="mb-4 flex items-center gap-2 text-sm font-bold text-[#F3F1EC]">
              <Filter size={17} className="text-[#8AA8C7]" />
              Menu Categories
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`rounded-full px-5 py-3 text-sm font-bold transition hover:-translate-y-0.5 ${
                  selectedCategory === "all"
                    ? "bg-[#8AA8C7] text-[#214371] shadow-md"
                    : "border border-[#8AA8C7]/40 text-[#F3F1EC] hover:bg-[#597899]"
                }`}
              >
                Everything
              </button>

              {MENU_CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  className={`rounded-full px-5 py-3 text-sm font-bold transition hover:-translate-y-0.5 ${
                    selectedCategory === category.id
                      ? "bg-[#8AA8C7] text-[#214371] shadow-md"
                      : "border border-[#8AA8C7]/40 text-[#F3F1EC] hover:bg-[#597899]"
                  }`}
                >
                  {category.title}
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[#8AA8C7]/30 pt-5 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-sm font-bold text-[#F3F1EC]">
                  Dietary:
                </span>

                {DIETARY_FILTERS.map((diet) => (
                  <button
                    key={diet.id}
                    type="button"
                    onClick={() => setSelectedDietary(diet.id)}
                    className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                      selectedDietary === diet.id
                        ? "bg-[#F3F1EC] text-[#214371]"
                        : "bg-[#214371] text-[#F3F1EC] hover:bg-[#597899]"
                    }`}
                  >
                    {diet.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4 text-sm text-[#F3F1EC]">
                <span>
                  <strong className="text-[#8AA8C7]">{totalVisibleItems}</strong>{" "}
                  items found
                </span>

                {(selectedCategory !== "all" ||
                  selectedDietary !== "all") && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="flex items-center gap-1 font-bold text-[#8AA8C7] hover:text-white"
                  >
                    <RotateCcw size={14} />
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MENU CATEGORY CARDS */}
      <section className="bg-[#E2E2E6] px-4 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-10">

          {filteredCategories.length === 0 ? (
            <div className="rounded-3xl bg-[#F3F1EC] p-12 text-center">
              <h2 className="font-editorial text-2xl font-bold text-[#214371]">
                Nothing found just yet!
              </h2>
              <p className="mt-3 text-sm text-[#4A2413]">
                Try changing your filters to see more options.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 rounded-full bg-[#214371] px-6 py-3 font-bold text-white"
              >
                Show everything
              </button>
            </div>
          ) : (
            filteredCategories.map((category, idx) => {
              const style = categoryStyles[
                MENU_CATEGORIES.findIndex((item) => item.id === category.id) %
                  categoryStyles.length
              ];

              return (
                <section
                  key={category.id}
                  className="overflow-hidden rounded-[2rem] shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className={`relative overflow-hidden px-6 py-8 sm:px-10 sm:py-10 ${style.header}`}>
                    <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full border-[25px] border-white/10" />
                    <div className="absolute bottom-[-65px] right-28 h-36 w-36 rounded-full bg-white/10" />

                    <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                      <div>
                        <div className="mb-4 flex items-center gap-3">
                          <span className={`flex h-10 w-10 items-center justify-center rounded-2xl text-sm font-black ${style.number}`}>
                            0{idx + 1}
                          </span>
                          <span className="text-xs font-bold uppercase tracking-[0.17em] opacity-80">
                            {category.serviceNote}
                          </span>
                        </div>

                        <h2 className="font-editorial text-3xl font-bold sm:text-4xl">
                          {category.title}
                        </h2>
                        <p className="mt-2 max-w-xl text-sm opacity-80">
                          {category.subtitle}
                        </p>
                      </div>

                      <div className="rounded-full border border-current/30 px-4 py-2 text-xs font-bold uppercase tracking-wider">
                        {category.items.length} selections
                      </div>
                    </div>
                  </div>

                  <div className={`px-5 py-4 sm:px-10 sm:py-7 ${style.body}`}>
                    <ul className="divide-y divide-[#597899]/25">
                      {category.items.map((item, itemIndex) => (
                        <li
                          key={item.id}
                          className="group rounded-2xl px-3 py-5 transition hover:bg-[#8AA8C7]/20 sm:px-5"
                        >
                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div className="flex items-start gap-3">
                              <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#214371] text-[10px] font-bold text-white">
                                {String(itemIndex + 1).padStart(2, "0")}
                              </span>

                              <div>
                                <h3 className="font-editorial text-xl font-bold text-[#2C130B] transition group-hover:text-[#184E77] sm:text-2xl">
                                  {item.name}
                                </h3>
                                <p className="mt-1 text-xs font-semibold text-[#597899]">
                                  {item.serving}
                                </p>
                              </div>
                            </div>

                            <span className={`w-fit rounded-xl px-5 py-2.5 text-base font-black shadow-sm transition group-hover:scale-105 ${style.price}`}>
                              ${item.price}
                            </span>
                          </div>

                          <div className="mt-3 pl-10">
                            <p className="max-w-3xl text-sm leading-relaxed text-[#4A2413]">
                              {item.notes}
                            </p>

                            {item.tags.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-2">
                                {item.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${style.tag}`}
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
                  </div>
                </section>
              );
            })
          )}

          {/* CUSTOMIZATIONS */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="relative overflow-hidden rounded-[2rem] bg-[#4A2413] p-7 text-[#F3F1EC] shadow-lg sm:p-9">
              <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border-[25px] border-[#8AA8C7]/15" />

              <div className="relative">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#8AA8C7]">
                  <Info size={17} />
                  Make it yours
                </div>

                <h3 className="font-editorial mt-4 text-3xl font-bold sm:text-4xl">
                  Little extras,
                  <br />
                  extra happiness.
                </h3>

                <div className="mt-7 divide-y divide-[#8AA8C7]/25">
                  {DISPENSARY_ADDONS.map((addon) => (
                    <div
                      key={addon.name}
                      className="flex items-center justify-between gap-4 py-4 text-sm"
                    >
                      <span className="font-semibold">{addon.name}</span>
                      <span className="font-black text-[#8AA8C7]">
                        {addon.price}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="relative overflow-hidden rounded-[2rem] bg-[#8AA8C7] p-7 shadow-lg sm:p-9">
              <div className="absolute -bottom-20 -right-12 h-64 w-64 rounded-full bg-[#597899]/30" />

              <div className="relative flex h-full flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#F3F1EC] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#214371]">
                    <Star size={14} className="fill-[#214371]" />
                    Your café moment awaits
                  </span>

                  <h3 className="font-editorial mt-6 text-4xl font-bold leading-tight text-[#214371] sm:text-5xl">
                    Stay for a while.
                    <br />
                    Make it a date.
                  </h3>

                  <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#2C130B]">
                    Good coffee tastes even better when shared. Come visit,
                    bring your favorite people, and make yourself at home.
                  </p>
                </div>

                <div className="mt-9 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate("booking")}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#214371] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:-translate-y-1 hover:bg-[#3B587A]"
                  >
                    <CalendarDays size={17} />
                    Reserve a Table
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate("products")}
                    className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#214371] px-6 py-3.5 text-sm font-bold text-[#214371] transition hover:bg-[#F3F1EC]"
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
      <div className="grid h-3 grid-cols-4">
        <div className="bg-[#4A2413]" />
        <div className="bg-[#214371]" />
        <div className="bg-[#8AA8C7]" />
        <div className="bg-[#597899]" />
      </div>
    </main>
  );
}

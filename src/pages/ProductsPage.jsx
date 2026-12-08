import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  CalendarDays,
  ArrowRight,
  Package,
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { SAMPLE_PRODUCTS, SAMPLE_SERVICES } from "../data/seedData";
import { CardGridSkeleton } from "../components/Skeletons";
import { useToast } from "../context/ToastContext";

export default function ProductsPage({ onNavigate }) {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const fetchProductsAndServices = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setProducts(
        SAMPLE_PRODUCTS.map((p, idx) => ({ ...p, id: `sample-prod-${idx}` }))
      );
      setServices(
        SAMPLE_SERVICES.map((s, idx) => ({ ...s, id: `sample-srv-${idx}` }))
      );
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [prodRes, servRes] = await Promise.all([
        supabase
          .from("products")
          .select("*")
          .order("created_at", { ascending: true }),
        supabase
          .from("services")
          .select("*")
          .eq("active", true)
          .order("created_at", { ascending: true }),
      ]);

      if (prodRes.error) throw prodRes.error;
      if (servRes.error) throw servRes.error;

      setProducts(
        prodRes.data && prodRes.data.length > 0
          ? prodRes.data
          : SAMPLE_PRODUCTS.map((p, idx) => ({ ...p, id: `sample-prod-${idx}` }))
      );

      setServices(
        servRes.data && servRes.data.length > 0
          ? servRes.data
          : SAMPLE_SERVICES.map((s, idx) => ({ ...s, id: `sample-srv-${idx}` }))
      );
    } catch (err) {
      console.error("[Doc’s Coffee] Products/Services fetch error:", err);
      setProducts(
        SAMPLE_PRODUCTS.map((p, idx) => ({ ...p, id: `sample-prod-${idx}` }))
      );
      setServices(
        SAMPLE_SERVICES.map((s, idx) => ({ ...s, id: `sample-srv-${idx}` }))
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProductsAndServices();
  }, [fetchProductsAndServices]);

  const categories = useMemo(() => {
    const unique = new Set(products.map((p) => p.category).filter(Boolean));
    return ["all", ...Array.from(unique)];
  }, [products]);

  const visibleProducts = useMemo(() => {
    if (selectedCategory === "all") return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const handleReservePickup = (product) => {
    showToast({
      title: "In-Café Pickup Hold",
      message: `${product.name} is available at our Dispensary Retail Counter. Reserve a table or visit us during café hours.`,
      type: "info",
    });
  };

  return (
    <div className="w-full">
      {/* =====================================================================
          SECTION 1: HEADER (Cool Mist Grey #E2E4E6)
      ====================================================================== */}
      <section className="border-b border-[#D0D5DA] bg-[#E2E4E6] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#A8CBE0]/75 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-[#2B1608] uppercase">
              <ShoppingBag className="h-3.5 w-3.5 text-[#0F5278]" />
              Small-Batch Roastery &amp; Hospitality
            </div>

            <h1 className="font-editorial mt-5 text-4xl font-semibold text-[#2B1608] sm:text-5xl lg:text-6xl">
              Products &amp; Services
            </h1>

            <div className="mx-auto mt-4 h-px w-16 bg-[#426680]" />

            <p className="mt-5 text-base leading-relaxed text-[#7A5036] sm:text-lg">
              Freshly rested single-origin whole-bean bags, precision ceramic brewing vessels, mobile espresso cart catering, and sensory calibration workshops.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: RETAIL COFFEE BAGS & BREWING GEAR (Soft Off-White #F5F6F7)
      ====================================================================== */}
      <section className="border-b border-[#D0D5DA] bg-[#F5F6F7] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#D0D5DA] pb-6 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-semibold tracking-[0.16em] text-[#7A5036] uppercase">
                Dispensary Retail Shelf
              </span>
              <h2 className="font-editorial mt-1 text-3xl font-semibold text-[#2B1608] sm:text-4xl">
                Whole-Bean Roasts &amp; Brewing Gear
              </h2>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#0F5278] text-[#FFFFFF]"
                        : "border border-[#D0D5DA] bg-[#FFFFFF] text-[#2B1608] hover:border-[#426680]"
                    }`}
                  >
                    {cat === "all" ? "All Retail" : cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8">
            {loading ? (
              <CardGridSkeleton count={4} columns="md:grid-cols-2" />
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {visibleProducts.map((product) => (
                  <article
                    key={product.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs transition-all hover:border-[#426680] sm:p-8"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <span className="rounded-full bg-[#A8CBE0]/65 px-3 py-1 text-xs font-semibold text-[#2B1608]">
                          {product.category}
                        </span>

                        <span className="tabular-prices rounded-lg border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-1 text-lg font-bold text-[#2B1608]">
                          ${Number(product.price).toFixed(2)}
                        </span>
                      </div>

                      <h3 className="font-editorial mt-4 text-2xl font-semibold text-[#2B1608] sm:text-3xl">
                        {product.name}
                      </h3>

                      <p className="mt-1.5 text-xs font-semibold tracking-wide text-[#7A5036]">
                        {[product.origin, product.roast_level, product.weight]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>

                      <p className="mt-3.5 text-sm leading-relaxed text-[#7A5036]">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#D0D5DA] pt-4">
                      {product.in_stock ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5278]">
                          <CheckCircle2 className="h-4 w-4" />
                          In Stock at Roastery
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A5036]">
                          <AlertTriangle className="h-4 w-4" />
                          Roasting Next Batch
                        </span>
                      )}

                      <button
                        type="button"
                        disabled={!product.in_stock}
                        onClick={() => handleReservePickup(product)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5278] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Package className="h-3.5 w-3.5" />
                        {product.in_stock ? "In-Café Pickup" : "Sold Out"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: CATERING, WORKSHOPS & SUBSCRIPTIONS (Cool Mist Grey #E2E4E6)
      ====================================================================== */}
      <section className="border-b border-[#D0D5DA] bg-[#E2E4E6] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.16em] text-[#7A5036] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#0F5278]" />
              Hospitality &amp; Education
            </div>
            <h2 className="font-editorial mt-2 text-3xl font-semibold text-[#2B1608] sm:text-4xl">
              Catering, Workshops &amp; Subscriptions
            </h2>
          </div>

          <div className="mt-8">
            {loading ? (
              <CardGridSkeleton count={3} columns="lg:grid-cols-3" />
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {services.map((service) => (
                  <article
                    key={service.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs sm:p-8"
                  >
                    <div>
                      <span className="text-xs font-semibold tracking-wider text-[#7A5036] uppercase">
                        {service.subtitle}
                      </span>
                      <h3 className="font-editorial mt-1.5 text-2xl font-semibold text-[#2B1608]">
                        {service.title}
                      </h3>

                      {service.price_label && (
                        <p className="tabular-prices mt-3 inline-block rounded-full bg-[#A8CBE0]/65 px-3.5 py-1 text-xs font-bold text-[#2B1608]">
                          {service.price_label}
                        </p>
                      )}

                      <p className="mt-4 text-sm leading-relaxed text-[#7A5036]">
                        {service.description}
                      </p>

                      {Array.isArray(service.highlights) &&
                        service.highlights.length > 0 && (
                          <ul className="mt-5 space-y-2 border-t border-[#D0D5DA] pt-4 text-xs text-[#2B1608]">
                            {service.highlights.map((bullet, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F5278]" />
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                    </div>

                    <div className="mt-6 border-t border-[#D0D5DA] pt-4">
                      <button
                        type="button"
                        onClick={() => onNavigate("booking")}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F5278] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
                      >
                        <CalendarDays className="h-4 w-4" />
                        Inquire or Book Session
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
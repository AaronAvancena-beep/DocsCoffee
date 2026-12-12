import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  CalendarDays,
  ArrowRight,
  Package,
  Coffee,
  Star,
  ArrowUpRight,
} from "lucide-react";

import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { CardGridSkeleton } from "../components/Skeletons";
import { useToast } from "../context/ToastContext";
import "./ProductsPage.css";

export default function ProductsPage({ onNavigate }) {
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const fetchProductsAndServices = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setProducts([]);
      setServices([]);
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

      setProducts(prodRes.data || []);
      setServices(servRes.data || []);
    } catch (err) {
      console.error("[Doc’s Coffee] Products/Services fetch error:", err);
      setProducts([]);
      setServices([]);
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
    <main className="products-page">
      {/* HERO */}
      <section className="products-hero">
        <div className="products-hero-decoration products-hero-circle-one" />
        <div className="products-hero-decoration products-hero-circle-two" />

        <div className="products-container products-hero-grid">
          <div className="products-hero-copy">
            <span className="products-eyebrow products-hero-eyebrow">
              <ShoppingBag size={15} />
              More to love at Doc's
            </span>

            <p className="products-kicker">
              Take a little piece of the café home
            </p>

            <h1>
              Beyond the cup.
              <br />
              <span>Made to enjoy.</span>
            </h1>

            <p className="products-hero-description">
              Explore our retail selections and café services. Find something
              to bring home, or plan your next coffee experience with us.
            </p>

            <div className="products-hero-actions">
              <a href="#retail-products" className="products-primary-link">
                Explore Products
                <ArrowUpRight size={17} />
              </a>

              <span className="products-hero-note">
                <Coffee size={17} />
                Coffee, food & good moments
              </span>
            </div>
          </div>

          <div className="products-hero-art">
            <div className="products-art-orbit products-art-orbit-one" />
            <div className="products-art-orbit products-art-orbit-two" />

            <div className="products-feature-card">
              <div className="products-feature-top">
                <span>THE DOC'S COLLECTION</span>
                <Star size={19} fill="currentColor" />
              </div>

              <div className="products-feature-icon">
                <div className="products-feature-icon-inner">
                  <ShoppingBag size={66} strokeWidth={1.3} />
                </div>
              </div>

              <p>Something good is waiting</p>
              <h2>Find your next favorite.</h2>
              <span className="products-feature-bottom">
                TAKE HOME A LITTLE HAPPINESS
              </span>
            </div>

            <div className="products-floating-label">
              <Sparkles size={15} />
              Made for your everyday
            </div>
          </div>
        </div>
      </section>

      {/* COLOR STRIP */}
      <div className="products-color-strip">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* RETAIL PRODUCTS */}
      <section id="retail-products" className="products-retail-section">
        <div className="products-container">
          <div className="products-section-heading">
            <div>
              <span className="products-section-kicker">
                <Package size={15} />
                THE RETAIL CORNER
              </span>

              <h2>Products to take home.</h2>

              <p>
                Browse the available retail selections and find something
                you'll love.
              </p>
            </div>

            <div className="products-section-stamp">
              <ShoppingBag size={23} />
              <span>
                SHOP THE
                <br />
                COLLECTION
              </span>
            </div>
          </div>

          {/* CATEGORY FILTERS */}
          {products.length > 0 && (
            <div className="products-filter-panel">
              <div className="products-filter-heading">
                <div>
                  <span>Find what you're looking for</span>
                  <h3>Browse by category</h3>
                </div>

                <span className="products-filter-count">
                  {visibleProducts.length}{" "}
                  {visibleProducts.length === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="products-category-list">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;

                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`products-category-pill ${
                        active ? "active" : ""
                      }`}
                    >
                      {cat === "all" ? "Everything" : cat}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* PRODUCT GRID */}
          <div className="products-grid-wrapper">
            {loading ? (
              <CardGridSkeleton count={4} columns="md:grid-cols-2" />
            ) : products.length === 0 ? (
              <div className="products-empty-state">
                <div className="products-empty-icon">
                  <ShoppingBag size={34} />
                </div>

                <h3>Coming Soon</h3>
                <p>
                  Our retail beans, brewing gear, and take-home selections are
                  currently being prepared. Check back soon or visit us in-café
                  for daily pours!
                </p>

                <button type="button" onClick={() => onNavigate("menu")}>
                  Explore Café Menu
                  <ArrowRight size={16} />
                </button>
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="products-empty-state">
                <div className="products-empty-icon">
                  <ShoppingBag size={34} />
                </div>

                <h3>Nothing here just yet!</h3>
                <p>
                  There are no products under this category right now. Try
                  browsing everything instead.
                </p>

                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                >
                  View All Products
                  <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <div className="products-grid">
                {visibleProducts.map((product, index) => (
                  <article
                    key={product.id}
                    className={`product-card product-card-${index % 4}`}
                  >
                    <div className="product-card-top">
                      <span className="product-category-label">
                        {product.category || "Doc's Selection"}
                      </span>

                      <span className="product-card-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="product-card-art">
                      <div className="product-card-art-circle">
                        <Package size={53} strokeWidth={1.2} />
                      </div>
                      <span className="product-card-art-sparkle">
                        <Sparkles size={19} />
                      </span>
                    </div>

                    <div className="product-card-content">
                      <div className="product-card-meta">
                        {[product.origin, product.roast_level, product.weight]
                          .filter(Boolean)
                          .join(" · ")}
                      </div>

                      <h3>{product.name}</h3>

                      <p className="product-card-description">
                        {product.description}
                      </p>
                    </div>

                    <div className="product-card-bottom">
                      <div className="product-price">
                        <span>PRICE</span>
                        <strong>₱{Number(product.price).toFixed(2)}</strong>
                      </div>

                      <div className="product-stock-status">
                        {product.in_stock ? (
                          <span className="in-stock">
                            <CheckCircle2 size={15} />
                            In Stock
                          </span>
                        ) : (
                          <span className="out-of-stock">
                            <AlertTriangle size={15} />
                            Unavailable
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={!product.in_stock}
                        onClick={() => handleReservePickup(product)}
                        className="product-pickup-button"
                      >
                        <Package size={15} />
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

      {/* SERVICES */}
      <section className="products-services-section">
        <div className="products-container">
          <div className="products-services-heading">
            <span className="products-section-kicker">
              <Sparkles size={15} />
              MORE THAN JUST COFFEE
            </span>

            <h2>Experiences worth sharing.</h2>

            <p>
              Discover the services available at Doc's Coffee and find
              something that suits your next visit.
            </p>
          </div>

          {loading ? (
            <CardGridSkeleton count={3} columns="lg:grid-cols-3" />
          ) : services.length === 0 ? (
            <div className="products-empty-state">
              <div className="products-empty-icon">
                <Sparkles size={34} />
              </div>

              <h3>Coming Soon</h3>
              <p>
                Our coffee cart catering packages, workshops, and café
                experiences are launching soon. Reserve a table or reach out to
                our team for inquiries.
              </p>

              <button type="button" onClick={() => onNavigate("booking")}>
                Reserve a Table
                <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <div className="products-services-grid">
              {services.map((service, index) => (
                <article
                  key={service.id}
                  className={`service-card service-card-${index % 3}`}
                >
                  <div className="service-card-top">
                    <span className="service-card-number">0{index + 1}</span>
                    <Sparkles size={19} />
                  </div>

                  <span className="service-subtitle">{service.subtitle}</span>

                  <h3>{service.title}</h3>

                  {service.price_label && (
                    <span className="service-price-label">
                      {service.price_label}
                    </span>
                  )}

                  <p className="service-description">{service.description}</p>

                  {Array.isArray(service.highlights) &&
                    service.highlights.length > 0 && (
                      <ul className="service-highlights">
                        {service.highlights.map((bullet, idx) => (
                          <li key={idx}>
                            <CheckCircle2 size={15} />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                  <button
                    type="button"
                    onClick={() => onNavigate("booking")}
                    className="service-book-button"
                  >
                    <CalendarDays size={16} />
                    Inquire or Book
                    <ArrowRight size={15} />
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="products-bottom-cta">
        <div className="products-container products-bottom-cta-inner">
          <div>
            <span>
              <Coffee size={15} />
              YOUR NEXT CAFÉ MOMENT
            </span>

            <h2>Make time for something good.</h2>

            <p>
              Bring your favorite people, enjoy a little break, and make
              yourself at home at Doc's Coffee.
            </p>
          </div>

          <button type="button" onClick={() => onNavigate("booking")}>
            <CalendarDays size={17} />
            Reserve a Table
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* FOOTER COLOR STRIP */}
      <div className="products-bottom-strip">
        <span />
        <span />
        <span />
        <span />
      </div>
    </main>
  );
}
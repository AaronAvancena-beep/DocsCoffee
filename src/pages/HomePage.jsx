
import React from "react";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  Phone,
  Mail,
} from "lucide-react";

import { CAFE_INFO, SIGNATURE_DRINKS } from "../data/homeData";
import "./HomePage.css";

export default function HomePage({ onNavigate }) {
  return (
    <main className="home-page">
      {/* HERO */}
      <section className="home-hero">
        <div className="home-container home-hero-grid">
          <div className="home-hero-content">
            <span className="home-eyebrow">
              Welcome to {CAFE_INFO.name}
            </span>

            <h1>
              Your daily coffee break{" "}
              <span>starts here.</span>
            </h1>

            <p className="home-hero-description">
              Good coffee, delicious food, and a welcoming place to
              enjoy your day. Whether you're catching up with friends
              or taking a little break, there's always something good
              waiting for you.
            </p>

            <div className="home-hero-actions">
              <button
                type="button"
                className="home-button home-button-primary"
                onClick={() => onNavigate("menu")}
              >
                Explore Our Menu
                <ArrowRight size={18} />
              </button>

              <button
                type="button"
                className="home-button home-button-outline"
                onClick={() => onNavigate("booking")}
              >
                <CalendarDays size={18} />
                Reserve a Table
              </button>
            </div>

            <div className="home-opening-hours">
              <div className="home-hours-icon">
                <Clock3 size={20} />
              </div>

              <div>
                <strong>Open Daily</strong>
                <span>8:00 AM – 9:00 PM</span>
              </div>
            </div>
          </div>

          <div className="home-hero-image-wrap">
            <img
              className="home-hero-image"
              src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1400&q=85"
              alt="Coffee being prepared in a cozy café"
            />

            <div className="home-hero-image-overlay" />

            <div className="home-hero-image-caption">
              <span>Coffee • Food • Good Moments</span>
              <h2>Sip. Eat. Enjoy.</h2>
              <p>Your everyday café, made for good moments.</p>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK INTRO */}
      <section className="home-intro-strip">
        <div className="home-container home-intro-content">
          <div>
            <h2>Make today a coffee kind of day.</h2>
            <p>
              Good drinks, good food, and a little time for yourself.
            </p>
          </div>

          <button
            type="button"
            className="home-button home-button-light"
            onClick={() => onNavigate("menu")}
          >
            View Menu
            <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* FEATURED MENU */}
      <section className="home-featured-section">
        <div className="home-container">
          <div className="home-section-heading">
            <div>
              <span className="home-section-label">
                A Little Something for Everyone
              </span>
              <h2>Something good is brewing.</h2>
              <p>
                Explore our menu selections. More items and updated
                prices will be added as the café menu is finalized.
              </p>
            </div>

            <button
              type="button"
              className="home-text-link"
              onClick={() => onNavigate("menu")}
            >
              See Full Menu
              <ArrowRight size={18} />
            </button>
          </div>

          <div className="home-menu-grid">
            {SIGNATURE_DRINKS.map((item) => (
              <article className="home-menu-card" key={item.id}>
                <div className="home-menu-image-wrap">
                  <img
                    src={
                      item.image ||
                      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900&q=85"
                    }
                    alt={item.name}
                    loading="lazy"
                  />

                  <span className="home-menu-category">
                    {item.category || "Café Selection"}
                  </span>
                </div>

                <div className="home-menu-card-content">
                  <h3>{item.name}</h3>
                  <p>{item.notes}</p>

                  <div className="home-menu-card-footer">
                    <span className="home-menu-price">
                      {item.price || "Price TBA"}
                    </span>

                    <button
                      type="button"
                      onClick={() => onNavigate("menu")}
                      aria-label={`View menu for ${item.name}`}
                    >
                      View Menu
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PROMOTIONAL SECTION */}
      <section className="home-promo-section">
        <div className="home-container home-promo-grid">
          <div className="home-promo-image-wrap">
            <img
              src="https://images.unsplash.com/photo-1559925393-8be0ec4767c8?w=1400&q=85"
              alt="Warm and inviting café interior"
              loading="lazy"
            />
          </div>

          <div className="home-promo-content">
            <span className="home-section-label">
              Your Next Café Stop
            </span>

            <h2>
              Good food.
              <br />
              Great coffee.
              <br />
              <span>Better moments.</span>
            </h2>

            <p>
              Drop by for your favorite drink, enjoy something
              delicious, and make room for a moment worth remembering.
            </p>

            <button
              type="button"
              className="home-button home-button-primary"
              onClick={() => onNavigate("booking")}
            >
              Plan Your Visit
              <CalendarDays size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* VISIT US */}
      <section className="home-visit-section">
        <div className="home-container home-visit-grid">
          <div className="home-visit-content">
            <span className="home-section-label">
              We'd Love to See You
            </span>

            <h2>Come visit us.</h2>

            <p>
              Stop by for coffee, food, and a comfortable place to
              spend your day. We're open every day and ready to
              welcome you.
            </p>

            <div className="home-visit-actions">
              <button
                type="button"
                className="home-button home-button-blue-light"
                onClick={() => onNavigate("booking")}
              >
                Reserve a Table
                <ArrowRight size={18} />
              </button>

              <button
                type="button"
                className="home-button home-button-dark-outline"
                onClick={() => onNavigate("menu")}
              >
                Explore Menu
              </button>
            </div>
          </div>

          <div className="home-contact-card">
            <div className="home-contact-item">
              <div className="home-contact-icon">
                <Clock3 size={20} />
              </div>

              <div>
                <strong>Opening Hours</strong>
                <span>Everyday: 8:00 AM – 9:00 PM</span>
              </div>
            </div>

            {CAFE_INFO.phone && (
              <div className="home-contact-item">
                <div className="home-contact-icon">
                  <Phone size={20} />
                </div>

                <div>
                  <strong>Give Us a Call</strong>
                  <a
                    href={`tel:${CAFE_INFO.phone.replace(/[^0-9+]/g, "")}`}
                  >
                    {CAFE_INFO.phone}
                  </a>
                </div>
              </div>
            )}

            {CAFE_INFO.email && (
              <div className="home-contact-item">
                <div className="home-contact-icon">
                  <Mail size={20} />
                </div>

                <div>
                  <strong>Send Us an Email</strong>
                  <a href={`mailto:${CAFE_INFO.email}`}>
                    {CAFE_INFO.email}
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

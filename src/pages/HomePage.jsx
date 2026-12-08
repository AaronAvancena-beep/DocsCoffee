
import React from "react";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  Phone,
} from "lucide-react";

import {
  CAFE_INFO,
  SIGNATURE_DRINKS,
} from "../data/homeData";

export default function HomePage({ onNavigate }) {
  return (
    <main className="overflow-hidden bg-[#F3F1EC] text-[#2C130B]">
      {/* HERO */}
      <section className="relative">
        <div className="grid min-h-[580px] lg:grid-cols-2">
          <div className="flex items-center px-6 py-16 sm:px-10 lg:px-16 xl:px-24">
            <div className="mx-auto max-w-xl">
              <span className="mb-5 inline-flex items-center rounded-full bg-[#E2E2E6] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#214371]">
                Welcome to Doc's Coffee + Kitchen
              </span>

              <h1 className="text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                Your daily
                <span className="block text-[#597899]">coffee break</span>
                starts here.
              </h1>

              <p className="mt-6 max-w-md text-base leading-7 text-[#5D514B] sm:text-lg">
                Good coffee, delicious food, and a welcoming place to enjoy
                the little moments. Drop by and make yourself at home.
              </p>

              <div className="mt-9 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate("menu")}
                  className="inline-flex items-center gap-3 rounded-full bg-[#214371] px-7 py-4 text-sm font-bold text-white shadow-md transition hover:-translate-y-1 hover:bg-[#3B587A]"
                >
                  Explore Our Menu
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate("booking")}
                  className="inline-flex items-center gap-3 rounded-full border-2 border-[#214371] px-7 py-4 text-sm font-bold text-[#214371] transition hover:bg-[#214371] hover:text-white"
                >
                  <CalendarDays className="h-4 w-4" />
                  Reserve a Table
                </button>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-[#D5D8DC] pt-6 text-sm font-semibold text-[#597899]">
                <span className="inline-flex items-center gap-2">
                  <Clock3 className="h-4 w-4" />
                  Open Daily
                </span>
                <span>8:00 AM – 9:00 PM</span>
              </div>
            </div>
          </div>

          <div className="relative min-h-[350px] lg:min-h-full">
            <img
              src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1600&q=90"
              alt="Freshly prepared coffee in a cozy café"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1D1713]/35 via-transparent to-transparent" />

            <div className="absolute bottom-7 left-7 right-7 rounded-2xl border border-white/30 bg-white/90 p-5 shadow-xl backdrop-blur-sm sm:bottom-10 sm:left-10 sm:right-auto sm:max-w-xs">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#597899]">
                Your café, your moment
              </p>
              <p className="mt-2 text-2xl font-black text-[#2C130B]">
                Sip. Eat. Enjoy.
              </p>
              <p className="mt-2 text-sm leading-6 text-[#62554E]">
                Make time for something good today.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK INTRO STRIP */}
      <section className="bg-[#214371] px-6 py-7 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#DCE8F3]">
              A little break goes a long way
            </p>
            <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Make today a coffee kind of day.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("menu")}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#214371] transition hover:bg-[#E2E2E6]"
          >
            View Menu <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* FEATURED MENU */}
      <section className="px-6 py-20 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#597899]">
                A taste of Doc's
              </span>
              <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
                Something good
                <span className="text-[#597899]"> is brewing.</span>
              </h2>
              <p className="mt-3 max-w-xl text-base leading-7 text-[#6B5C53]">
                Explore some of the categories waiting for you at Doc's.
                Menu selections and prices will be updated soon.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate("menu")}
              className="inline-flex w-fit items-center gap-2 border-b-2 border-[#214371] pb-1 text-sm font-bold text-[#214371] transition hover:gap-4"
            >
              See Full Menu <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SIGNATURE_DRINKS.map((item) => (
              <article
                key={item.id}
                className="group overflow-hidden rounded-2xl bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div className="relative h-56 overflow-hidden bg-[#E2E2E6]">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#214371]">
                    {item.category}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-extrabold leading-snug">
                      {item.name}
                    </h3>
                    <span className="shrink-0 rounded-full bg-[#E2E2E6] px-3 py-1 text-xs font-bold text-[#214371]">
                      {item.price}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-[#766960]">
                    {item.notes}
                  </p>

                  <button
                    type="button"
                    onClick={() => onNavigate("menu")}
                    className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#214371] transition hover:gap-3"
                  >
                    Explore <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PROMOTIONAL BANNER */}
      <section className="px-6 pb-20 sm:px-10 lg:px-16">
        <div className="mx-auto grid max-w-7xl overflow-hidden rounded-[2rem] bg-[#D5D8DC] md:grid-cols-2">
          <div className="flex items-center px-7 py-12 sm:px-12 lg:px-16">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#214371]">
                Your next favorite spot
              </span>
              <h2 className="mt-4 text-4xl font-black leading-tight sm:text-5xl">
                Good food.
                <br />
                Great coffee.
                <br />
                Better moments.
              </h2>
              <p className="mt-5 max-w-md leading-7 text-[#514943]">
                Bring your friends, enjoy your favorites, and spend a little
                more time doing what you love.
              </p>

              <button
                type="button"
                onClick={() => onNavigate("booking")}
                className="mt-7 inline-flex items-center gap-3 rounded-full bg-[#214371] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#3B587A]"
              >
                Plan Your Visit <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative min-h-[300px]">
            <img
              src="https://images.unsplash.com/photo-1559925393-8be0ec4767c8?w=1400&q=85"
              alt="Welcoming café interior"
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* VISIT US */}
      <section className="bg-[#2C130B] px-6 py-16 text-white sm:px-10 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 md:items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#AFC4DA]">
              Come on over
            </span>
            <h2 className="mt-3 text-4xl font-black sm:text-5xl">
              We'd love to
              <span className="block text-[#8AA8C7]">see you here.</span>
            </h2>
            <p className="mt-4 max-w-lg leading-7 text-white/75">
              Stop by Doc's Coffee + Kitchen for your coffee fix, a bite to eat,
              or a relaxing break.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/15 bg-white/5 p-5">
              <Clock3 className="h-6 w-6 text-[#8AA8C7]" />
              <h3 className="mt-4 font-bold">Opening Hours</h3>
              <p className="mt-2 text-sm text-white/75">
                Every day
                <br />
                8:00 AM – 9:00 PM
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/5 p-5">
              <Phone className="h-6 w-6 text-[#8AA8C7]" />
              <h3 className="mt-4 font-bold">Get in Touch</h3>
              <a
                href={`tel:${CAFE_INFO.phone.replaceAll(" ", "")}`}
                className="mt-2 block text-sm text-white/75 hover:text-white"
              >
                {CAFE_INFO.phone}
              </a>
              <a
                href={`mailto:${CAFE_INFO.email}`}
                className="mt-1 block break-all text-sm text-white/75 hover:text-white"
              >
                {CAFE_INFO.email}
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

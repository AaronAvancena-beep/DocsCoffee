import React from "react";
import {
  ArrowRight,
  CalendarDays,
  Sparkles,
  Thermometer,
  Droplets,
  Award,
  Quote,
} from "lucide-react";
import BrandMark from "../components/BrandMark";
import {
  PHILOSOPHY_PILLARS,
  SIGNATURE_DRINKS,
  PRESS_HIGHLIGHTS,
  TESTIMONIALS,
} from "../data/homeData";

export default function HomePage({ onNavigate }) {
  return (
    <div className="w-full">
      {/* =====================================================================
          SECTION 1: HERO (Cool Mist Grey #E2E4E6 + Crisp Pure White #FFFFFF)
      ====================================================================== */}
      <section className="border-b border-[#D0D5DA] bg-[#E2E4E6]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:px-8">
          {/* Left Column: Editorial Headline & Dual CTAs */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#A8CBE0]/75 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-[#2B1608] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#0F5278]" />
              Small-Batch Specialty Roastery &amp; Café
            </div>

            <h1 className="font-editorial mt-6 text-4xl font-semibold leading-[1.1] text-[#2B1608] sm:text-5xl lg:text-6xl">
              Precision-Roasted Craft,{" "}
              <span className="italic text-[#7A5036]">Poured with Quiet Care.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#2B1608]/90 sm:text-lg">
              Where clinical attention to extraction meets the restorative calm of an artisanal neighborhood sanctuary. Experience single-origin pour-overs, calibrated espresso, and house-baked morning pastries.
            </p>

            {/* Dual CTAs: Doc's Navy Blue Primary + Slate Steel Blue Outlined Secondary */}
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => onNavigate("menu")}
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#0F5278] px-7 py-3.5 text-sm font-semibold text-[#FFFFFF] shadow-sm transition-all duration-200 hover:bg-[#426680]"
              >
                Explore the Menu
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate("booking")}
                className="inline-flex items-center justify-center gap-2.5 rounded-full border-2 border-[#426680] bg-[#FFFFFF] px-7 py-3.5 text-sm font-semibold text-[#0F5278] transition-all duration-200 hover:border-[#0F5278] hover:bg-[#F5F6F7]"
              >
                <CalendarDays className="h-4 w-4 text-[#426680]" />
                Reserve a Table
              </button>
            </div>

            {/* Subtle Key Metrics Strip */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#D0D5DA] pt-6 sm:max-w-lg">
              <div>
                <p className="font-editorial text-2xl font-semibold text-[#2B1608]">
                  93.0°C
                </p>
                <p className="text-xs font-medium text-[#7A5036]">
                  PID Brew Calibration
                </p>
              </div>
              <div>
                <p className="font-editorial text-2xl font-semibold text-[#2B1608]">
                  100%
                </p>
                <p className="text-xs font-medium text-[#7A5036]">
                  Direct-Trade Microlots
                </p>
              </div>
              <div>
                <p className="font-editorial text-2xl font-semibold text-[#2B1608]">
                  48 hrs
                </p>
                <p className="text-xs font-medium text-[#7A5036]">
                  Peak Degas Rest Window
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Crisp Pure White Editorial Tasting Card */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-7 shadow-sm sm:p-8">
              {/* Top Emblem & Roast Sheet Header */}
              <div className="flex items-center justify-between border-b border-[#D0D5DA] pb-5">
                <div className="flex items-center gap-3">
                  <BrandMark size={48} />
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.16em] text-[#7A5036] uppercase">
                      Daily Dispensary Sheet
                    </p>
                    <p className="font-editorial text-xl font-semibold text-[#2B1608]">
                      Batch No. 042-ET
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#A8CBE0]/65 px-3 py-1 text-xs font-semibold text-[#2B1608]">
                  On Bar Now
                </span>
              </div>

              {/* Featured Origin Breakdown */}
              <div className="mt-6 space-y-4">
                <div>
                  <p className="text-xs font-medium tracking-wider text-[#7A5036] uppercase">
                    Featured Single Origin
                  </p>
                  <h2 className="font-editorial mt-1 text-2xl font-semibold text-[#2B1608]">
                    Ethiopia Worka Sakaro
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#7A5036]">
                    Washed heirloom varietal grown at 2,150 MASL. Expect crystalline floral aromatics, white peach, and sweet bergamot tea.
                  </p>
                </div>

                {/* Brew Telemetry Grid */}
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] p-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#426680] bg-[#FFFFFF] text-[#0F5278]">
                      <Thermometer className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[11px] text-[#7A5036]">Water Temp</p>
                      <p className="tabular-prices text-sm font-semibold text-[#2B1608]">
                        93°C / 199°F
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#426680] bg-[#FFFFFF] text-[#0F5278]">
                      <Droplets className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[11px] text-[#7A5036]">Brew Ratio</p>
                      <p className="tabular-prices text-sm font-semibold text-[#2B1608]">
                        1 : 16.5 V60
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tasting Spectrum Bars */}
                <div className="space-y-2.5 pt-1">
                  {[
                    { label: "Floral Clarity", width: "w-11/12" },
                    { label: "Silky Body", width: "w-3/4" },
                    { label: "Roast Bitterness", width: "w-1/6" },
                  ].map((metric) => (
                    <div key={metric.label}>
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[#2B1608]">{metric.label}</span>
                        <span className="text-[#7A5036]">Calibrated</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E4E6]">
                        <div
                          className={`h-full rounded-full bg-[#426680] ${metric.width}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card Footer CTA */}
              <div className="mt-6 border-t border-[#D0D5DA] pt-4">
                <button
                  type="button"
                  onClick={() => onNavigate("menu")}
                  className="flex w-full items-center justify-between text-sm font-semibold text-[#0F5278] transition-colors hover:text-[#426680]"
                >
                  <span>View Today’s Full Pour-Over Flight</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: BRAND PHILOSOPHY (Soft Off-White #F5F6F7)
      ====================================================================== */}
      <section className="border-b border-[#D0D5DA] bg-[#F5F6F7] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5036] uppercase">
              Our Philosophy &amp; Story
            </p>
            <h2 className="font-editorial mt-3 text-3xl font-semibold text-[#2B1608] sm:text-4xl lg:text-5xl">
              Where Diagnostic Precision Meets Warmth
            </h2>
            <div className="mx-auto mt-4 h-px w-16 bg-[#426680]" />
            <p className="mt-5 text-base leading-relaxed text-[#7A5036] sm:text-lg">
              Doc’s Coffee began with a simple observation: the best cup of coffee requires the same calm focus, empirical curiosity, and human empathy as good medicine. Every detail—from reverse-osmosis mineral balance to acoustic seating—is designed to restore your pace.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            {PHILOSOPHY_PILLARS.map((pillar) => (
              <article
                key={pillar.id}
                className="flex flex-col justify-between rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-8 shadow-2xs transition-all duration-200 hover:border-[#426680]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#426680] bg-[#F5F6F7] font-editorial text-lg font-semibold text-[#0F5278]">
                      {pillar.number}
                    </span>
                    <span className="text-xs font-medium tracking-wider text-[#7A5036] uppercase">
                      {pillar.subtitle}
                    </span>
                  </div>

                  <h3 className="font-editorial mt-6 text-2xl font-semibold text-[#2B1608]">
                    {pillar.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#7A5036]">
                    {pillar.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-[#D0D5DA] pt-4">
                  <span className="text-xs font-semibold text-[#0F5278]">
                    Doc’s Standard · Verified Daily
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: FEATURED SIGNATURE DRINKS (Cool Mist Grey #E2E4E6)
      ====================================================================== */}
      <section className="border-b border-[#D0D5DA] bg-[#E2E4E6] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5036] uppercase">
                Curated Menu Preview
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-semibold text-[#2B1608] sm:text-4xl lg:text-5xl">
                Signature Preparations
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate("menu")}
              className="inline-flex items-center gap-2 self-start rounded-full border border-[#426680] bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#0F5278] transition-colors hover:bg-[#0F5278] hover:text-[#FFFFFF] md:self-auto"
            >
              Full Menu &amp; Price List
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {SIGNATURE_DRINKS.map((drink) => (
              <article
                key={drink.id}
                className="flex flex-col justify-between rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs transition-all duration-200 hover:border-[#426680] sm:p-7"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-xs font-semibold tracking-wider text-[#7A5036] uppercase">
                        {drink.category}
                      </span>
                      <h3 className="font-editorial mt-1 text-2xl font-semibold text-[#2B1608]">
                        {drink.name}
                      </h3>
                    </div>
                    <span className="tabular-prices rounded-lg border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-1 text-base font-bold text-[#2B1608]">
                      {drink.price}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#7A5036]">
                    {drink.notes}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#D0D5DA] pt-4">
                  <div className="flex flex-wrap gap-2">
                    {drink.badges.map((badge) => (
                      <span
                        key={badge}
                        className="rounded-full bg-[#A8CBE0]/65 px-3 py-0.5 text-xs font-semibold text-[#2B1608]"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                  <span className="text-xs font-medium text-[#426680]">
                    {drink.temp}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: PRESS & GUEST TESTIMONIALS (Soft Off-White #F5F6F7)
      ====================================================================== */}
      <section className="bg-[#F5F6F7] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Editorial Press Highlights */}
          <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-8 sm:p-10">
            <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#7A5036] uppercase">
              <Award className="h-4 w-4 text-[#0F5278]" />
              Editorial &amp; Press Recognition
            </div>

            <div className="mt-8 grid grid-cols-1 divide-y divide-[#D0D5DA] md:grid-cols-3 md:divide-x md:divide-y-0">
              {PRESS_HIGHLIGHTS.map((item) => (
                <div
                  key={item.publication}
                  className="px-4 py-5 text-center first:pt-0 last:pb-0 md:px-6 md:py-0"
                >
                  <p className="font-editorial text-lg italic leading-relaxed text-[#2B1608]">
                    {item.quote}
                  </p>
                  <p className="mt-3 text-xs font-semibold tracking-widest text-[#0F5278] uppercase">
                    — {item.publication}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Guest Testimonials */}
          <div className="mt-14">
            <div className="text-center">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5036] uppercase">
                Guest Notes
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-semibold text-[#2B1608] sm:text-4xl">
                Words from the Morning Table
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((item) => (
                <figure
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-7 shadow-2xs"
                >
                  <div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#426680] bg-[#F5F6F7] text-[#0F5278]">
                      <Quote className="h-4 w-4" />
                    </div>
                    <blockquote className="mt-4 text-sm leading-relaxed text-[#2B1608]">
                      “{item.quote}”
                    </blockquote>
                  </div>

                  <figcaption className="mt-6 border-t border-[#D0D5DA] pt-4">
                    <p className="font-editorial text-lg font-semibold text-[#2B1608]">
                      {item.author}
                    </p>
                    <p className="text-xs text-[#7A5036]">{item.role}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          {/* Bottom Reservation Banner */}
          <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-2xl border border-[#D0D5DA] bg-[#E2E4E6] p-8 text-center sm:p-10 md:flex-row md:text-left">
            <div>
              <span className="inline-block rounded-full bg-[#A8CBE0]/75 px-3 py-1 text-xs font-semibold text-[#2B1608]">
                Window Bar &amp; Quiet Lounge
              </span>
              <h3 className="font-editorial mt-3 text-2xl font-semibold text-[#2B1608] sm:text-3xl">
                Planning a morning tasting or private study session?
              </h3>
              <p className="mt-1.5 text-sm text-[#7A5036]">
                Reserve seating in our sunlit courtyard window bar or acoustic lounge.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate("booking")}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#0F5278] px-7 py-3.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
            >
              <CalendarDays className="h-4 w-4" />
              Reserve a Table
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
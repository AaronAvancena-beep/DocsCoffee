import React, { useState } from "react";
import {
  ShoppingBag,
  Sparkles,
  Scale,
  MapPin,
  SlidersHorizontal,
  Check,
  CalendarDays,
  Users,
  Repeat,
  ArrowRight,
  X,
  Send,
  CheckCircle2,
} from "lucide-react";
import {
  GRIND_OPTIONS,
  COFFEE_BAGS,
  BREWING_GEAR,
  CAFE_SERVICES,
} from "../data/productsData";

const SERVICE_ICONS = {
  "service-catering": CalendarDays,
  "service-workshops": Users,
  "service-subscription": Repeat,
};

export default function ProductsPage({ onNavigate }) {
  const [selectedGrind, setSelectedGrind] = useState("whole-bean");
  const [reservedItems, setReservedItems] = useState([]);

  // Service Inquiry Modal State
  const [inquiryService, setInquiryService] = useState(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    serviceTitle: "",
    preferredDate: "",
    groupSize: "",
    notes: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [inquirySubmitted, setInquirySubmitted] = useState(false);

  const toggleReserveItem = (itemId) => {
    setReservedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  const openInquiryModal = (service) => {
    setInquiryService(service);
    setFormData({
      fullName: "",
      email: "",
      serviceTitle: service.title,
      preferredDate: "",
      groupSize: "",
      notes: "",
    });
    setFormErrors({});
    setInquirySubmitted(false);
  };

  const closeInquiryModal = () => {
    setInquiryService(null);
    setInquirySubmitted(false);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const errors = {};

    if (!formData.fullName.trim()) {
      errors.fullName = "Please enter your full name.";
    }
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Please enter a valid email address.";
    }
    if (!formData.preferredDate.trim()) {
      errors.preferredDate = "Please specify a target date or start month.";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setInquirySubmitted(true);
  };

  const activeGrindLabel =
    GRIND_OPTIONS.find((g) => g.id === selectedGrind)?.label || "Whole Bean";

  return (
    <div className="w-full">
      {/* =====================================================================
          SECTION 1: HERO HEADER (Cool Mist Grey #E2E4E6)
      ====================================================================== */}
      <section className="border-b border-[#D0D5DA] bg-[#E2E4E6] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#A8CBE0]/75 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-[#2B1608] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#0F5278]" />
              Small-Batch Retail &amp; Hospitality Services
            </div>

            <h1 className="font-editorial mt-5 text-4xl font-semibold text-[#2B1608] sm:text-5xl lg:text-6xl">
              Roastery Goods &amp; Services
            </h1>

            <div className="mx-auto mt-4 h-px w-16 bg-[#426680]" />

            <p className="mt-5 text-base leading-relaxed text-[#7A5036] sm:text-lg">
              Bring Doc’s Coffee calibration home with freshly rested single-origin bags and laboratory-grade brewing vessels, or partner with our baristas for private events and workshops.
            </p>

            {/* Quick Section Anchors */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#roast-bags"
                className="rounded-full bg-[#0F5278] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680] sm:text-sm"
              >
                Whole-Bean Roasts
              </a>
              <a
                href="#brewing-gear"
                className="rounded-full border border-[#426680] bg-[#FFFFFF] px-5 py-2.5 text-xs font-semibold text-[#0F5278] transition-colors hover:border-[#0F5278] hover:bg-[#F5F6F7] sm:text-sm"
              >
                Brewing Accessories
              </a>
              <a
                href="#cafe-services"
                className="rounded-full border border-[#426680] bg-[#FFFFFF] px-5 py-2.5 text-xs font-semibold text-[#0F5278] transition-colors hover:border-[#0F5278] hover:bg-[#F5F6F7] sm:text-sm"
              >
                Catering &amp; Subscriptions
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: WHOLE-BEAN & GROUND COFFEE BAGS (Soft Off-White #F5F6F7)
      ====================================================================== */}
      <section
        id="roast-bags"
        className="scroll-mt-20 border-b border-[#D0D5DA] bg-[#F5F6F7] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header & Interactive Grind Selector */}
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5036] uppercase">
                Roasted Tuesday &amp; Friday
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-semibold text-[#2B1608] sm:text-4xl">
                Single-Origin &amp; House Roasts
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#7A5036]">
                Every 340g valve-sealed bag lists roast date, farm altitude, and extraction recipe. Select your preferred grind before reserving for café pickup.
              </p>
            </div>

            {/* Grind Calibration Selector */}
            <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-3 shadow-2xs">
              <div className="mb-2 flex items-center gap-1.5 px-1 text-[11px] font-semibold tracking-wider text-[#7A5036] uppercase">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#0F5278]" />
                Grind Preparation
              </div>
              <div className="flex flex-wrap gap-1.5">
                {GRIND_OPTIONS.map((grind) => {
                  const isActive = selectedGrind === grind.id;
                  return (
                    <button
                      key={grind.id}
                      type="button"
                      onClick={() => setSelectedGrind(grind.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        isActive
                          ? "bg-[#0F5278] text-[#FFFFFF]"
                          : "bg-[#F5F6F7] text-[#2B1608] hover:bg-[#A8CBE0]/50"
                      }`}
                    >
                      {grind.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Coffee Bag Cards Grid */}
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {COFFEE_BAGS.map((bag) => {
              const isReserved = reservedItems.includes(bag.id);
              return (
                <article
                  key={bag.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs transition-all duration-200 hover:border-[#426680] sm:p-8"
                >
                  <div>
                    {/* Top Row: Badge + Price */}
                    <div className="flex items-start justify-between gap-4">
                      <span className="rounded-full bg-[#A8CBE0]/65 px-3 py-1 text-xs font-semibold text-[#2B1608]">
                        {bag.badge}
                      </span>
                      <span className="tabular-prices rounded-lg border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-1 text-base font-bold text-[#2B1608]">
                        ${bag.price}
                      </span>
                    </div>

                    {/* Title & Origin */}
                    <h3 className="font-editorial mt-4 text-2xl font-semibold text-[#2B1608] sm:text-3xl">
                      {bag.name}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#7A5036]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#426680]" />
                        {bag.origin}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Scale className="h-3.5 w-3.5 text-[#426680]" />
                        {bag.weight}
                      </span>
                    </div>

                    {/* Tasting Notes */}
                    <p className="mt-4 text-sm leading-relaxed text-[#7A5036]">
                      {bag.tastingNotes}
                    </p>
                  </div>

                  {/* Metadata Spec Strip & Pickup Reserve Button */}
                  <div className="mt-6 border-t border-[#D0D5DA] pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <span className="text-[#7A5036]">Altitude &amp; Process: </span>
                        <span className="font-semibold text-[#2B1608]">
                          {bag.elevation}
                        </span>
                      </div>

                      {/* Roast Level Indicator */}
                      <div className="flex items-center gap-2">
                        <span className="text-[#7A5036]">Roast:</span>
                        <span className="font-semibold text-[#2B1608]">
                          {bag.roastLevel}
                        </span>
                        <span className="inline-flex gap-1" aria-hidden="true">
                          {[1, 2, 3, 4].map((step) => (
                            <span
                              key={step}
                              className={`h-2 w-2 rounded-full ${
                                step <= bag.roastStep
                                  ? "bg-[#7A5036]"
                                  : "bg-[#D0D5DA]"
                              }`}
                            />
                          ))}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleReserveItem(bag.id)}
                      className={`mt-4 flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                        isReserved
                          ? "bg-[#426680] text-[#FFFFFF]"
                          : "bg-[#0F5278] text-[#FFFFFF] hover:bg-[#426680]"
                      }`}
                    >
                      {isReserved ? (
                        <>
                          <Check className="h-4 w-4" />
                          Reserved for Café Pickup ({activeGrindLabel})
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="h-4 w-4" />
                          Reserve for Pickup · {activeGrindLabel}
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: BRANDED BREWING ACCESSORIES (Cool Mist Grey #E2E4E6)
      ====================================================================== */}
      <section
        id="brewing-gear"
        className="scroll-mt-20 border-b border-[#D0D5DA] bg-[#E2E4E6] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5036] uppercase">
              Precision Extraction Hardware
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-semibold text-[#2B1608] sm:text-4xl">
              Branded Brewing Accessories
            </h2>
            <p className="mt-2 text-sm text-[#7A5036]">
              Designed in collaboration with ceramicists and metalworkers to mirror the tools on our main espresso and pour-over bar.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BREWING_GEAR.map((gear) => {
              const isReserved = reservedItems.includes(gear.id);
              return (
                <article
                  key={gear.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs transition-all duration-200 hover:border-[#426680]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#A8CBE0]/65 px-2.5 py-0.5 text-[11px] font-semibold text-[#2B1608]">
                        {gear.badge}
                      </span>
                      <span className="tabular-prices text-base font-bold text-[#2B1608]">
                        ${gear.price}
                      </span>
                    </div>

                    <p className="mt-4 text-[11px] font-semibold tracking-wider text-[#7A5036] uppercase">
                      {gear.category}
                    </p>
                    <h3 className="font-editorial mt-1 text-xl font-semibold leading-snug text-[#2B1608]">
                      {gear.name}
                    </h3>

                    <p className="mt-2 text-xs font-medium text-[#426680]">
                      {gear.specs}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-[#7A5036]">
                      {gear.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-[#D0D5DA] pt-4">
                    <button
                      type="button"
                      onClick={() => toggleReserveItem(gear.id)}
                      className={`flex w-full items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                        isReserved
                          ? "border-[#0F5278] bg-[#0F5278] text-[#FFFFFF]"
                          : "border-[#426680] bg-[#FFFFFF] text-[#0F5278] hover:bg-[#0F5278] hover:text-[#FFFFFF]"
                      }`}
                    >
                      {isReserved ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Held at Counter
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="h-3.5 w-3.5" />
                          Hold for In-Café Pickup
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pickup Reservation Summary Banner (appears when at least 1 item is held) */}
          {reservedItems.length > 0 && (
            <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#426680] bg-[#FFFFFF] p-5 shadow-xs sm:flex-row">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#426680] bg-[#F5F6F7] text-[#0F5278]">
                  <ShoppingBag className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#2B1608]">
                    {reservedItems.length}{" "}
                    {reservedItems.length === 1 ? "item" : "items"} held for in-café pickup
                  </p>
                  <p className="text-xs text-[#7A5036]">
                    Mention your name at the retail counter or pair with a table reservation.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setReservedItems([])}
                  className="text-xs font-semibold text-[#7A5036] hover:text-[#2B1608]"
                >
                  Clear List
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("booking")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5278] px-5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
                >
                  Pair with Table Booking
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: HOSPITALITY SERVICES (Soft Off-White #F5F6F7)
      ====================================================================== */}
      <section
        id="cafe-services"
        className="scroll-mt-20 bg-[#F5F6F7] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5036] uppercase">
              Beyond the Daily Bar
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-semibold text-[#2B1608] sm:text-4xl lg:text-5xl">
              Catering, Workshops &amp; Subscriptions
            </h2>
            <div className="mx-auto mt-4 h-px w-16 bg-[#426680]" />
            <p className="mt-4 text-sm leading-relaxed text-[#7A5036] sm:text-base">
              Whether hosting an event, sharpening your home extraction technique, or automating fresh roast deliveries, our hospitality team tailors every detail.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
            {CAFE_SERVICES.map((service) => {
              const IconComponent = SERVICE_ICONS[service.id] || CalendarDays;
              return (
                <article
                  key={service.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-7 shadow-2xs transition-all duration-200 hover:border-[#426680] sm:p-8"
                >
                  <div>
                    {/* Circular Slate Steel Blue Framed Icon + Subtitle */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#426680] bg-[#F5F6F7] text-[#0F5278]">
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-[#A8CBE0]/65 px-3 py-1 text-xs font-semibold text-[#2B1608]">
                        {service.subtitle}
                      </span>
                    </div>

                    <h3 className="font-editorial mt-6 text-2xl font-semibold text-[#2B1608]">
                      {service.title}
                    </h3>

                    <p className="tabular-prices mt-1.5 text-sm font-semibold text-[#0F5278]">
                      {service.rate}
                    </p>

                    <p className="mt-4 text-sm leading-relaxed text-[#7A5036]">
                      {service.description}
                    </p>

                    {/* Service Highlights List */}
                    <ul className="mt-6 space-y-2.5 border-t border-[#D0D5DA] pt-5">
                      {service.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-[#2B1608] sm:text-sm"
                        >
                          <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#A8CBE0]/75 text-[#0F5278]">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Primary Inquiry CTA Button */}
                  <div className="mt-8 border-t border-[#D0D5DA] pt-5">
                    <button
                      type="button"
                      onClick={() => openInquiryModal(service)}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0F5278] px-6 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
                    >
                      {service.ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          INTERACTIVE SERVICE INQUIRY MODAL
      ====================================================================== */}
      {inquiryService && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inquiry-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1608]/50 p-4 backdrop-blur-xs"
        >
          <div className="relative w-full max-w-lg rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-xl sm:p-8">
            <button
              type="button"
              onClick={closeInquiryModal}
              aria-label="Close inquiry modal"
              className="absolute top-5 right-5 rounded-full border border-[#D0D5DA] p-1.5 text-[#2B1608] transition-colors hover:border-[#426680] hover:text-[#0F5278]"
            >
              <X className="h-4 w-4" />
            </button>

            {inquirySubmitted ? (
              <div className="py-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#426680] bg-[#A8CBE0]/50 text-[#0F5278]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3
                  id="inquiry-modal-title"
                  className="font-editorial mt-4 text-3xl font-semibold text-[#2B1608]"
                >
                  Service Inquiry Received
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#7A5036]">
                  Thank you, <strong className="text-[#2B1608]">{formData.fullName}</strong>. Our hospitality coordinator will reach out to{" "}
                  <strong className="text-[#2B1608]">{formData.email}</strong> within one business day regarding{" "}
                  <strong className="text-[#2B1608]">{formData.serviceTitle}</strong>.
                </p>

                <div className="mt-6 rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] p-4 text-left text-xs">
                  <p className="font-semibold text-[#2B1608]">
                    Target Date / Start: <span className="font-normal text-[#7A5036]">{formData.preferredDate}</span>
                  </p>
                  {formData.groupSize && (
                    <p className="mt-1 font-semibold text-[#2B1608]">
                      Est. Guests / Plan: <span className="font-normal text-[#7A5036]">{formData.groupSize}</span>
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={closeInquiryModal}
                  className="mt-6 w-full rounded-full bg-[#0F5278] px-6 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
                >
                  Done
                </button>
              </div>
            ) : (
              <div>
                <span className="inline-block rounded-full bg-[#A8CBE0]/75 px-3 py-1 text-xs font-semibold text-[#2B1608]">
                  {inquiryService.subtitle}
                </span>
                <h3
                  id="inquiry-modal-title"
                  className="font-editorial mt-3 text-2xl font-semibold text-[#2B1608] sm:text-3xl"
                >
                  {inquiryService.title}
                </h3>
                <p className="mt-1 text-xs text-[#7A5036]">
                  Complete the brief details below and our lead roaster or event director will prepare a tailored proposal.
                </p>

                <form onSubmit={handleFormSubmit} noValidate className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#2B1608]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={formData.fullName}
                      onChange={(e) =>
                        setFormData({ ...formData, fullName: e.target.value })
                      }
                      placeholder="Dr. Clara Bennett"
                      className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#2B1608] placeholder:text-[#7A5036]/60"
                    />
                    {formErrors.fullName && (
                      <p className="mt-1 text-xs font-medium text-[#7A5036]">
                        {formErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#2B1608]">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="clara@example.com"
                        className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#2B1608] placeholder:text-[#7A5036]/60"
                      />
                      {formErrors.email && (
                        <p className="mt-1 text-xs font-medium text-[#7A5036]">
                          {formErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#2B1608]">
                        Target Date / Start Month *
                      </label>
                      <input
                        type="text"
                        value={formData.preferredDate}
                        onChange={(e) =>
                          setFormData({ ...formData, preferredDate: e.target.value })
                        }
                        placeholder="e.g., Jan 24 or Next Month"
                        className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#2B1608] placeholder:text-[#7A5036]/60"
                      />
                      {formErrors.preferredDate && (
                        <p className="mt-1 text-xs font-medium text-[#7A5036]">
                          {formErrors.preferredDate}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#2B1608]">
                      Estimated Guest Count or Grind Preference
                    </label>
                    <input
                      type="text"
                      value={formData.groupSize}
                      onChange={(e) =>
                        setFormData({ ...formData, groupSize: e.target.value })
                      }
                      placeholder="e.g., 45 guests / Whole Bean Light Roast"
                      className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#2B1608] placeholder:text-[#7A5036]/60"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#2B1608]">
                      Additional Notes
                    </label>
                    <textarea
                      rows={3}
                      value={formData.notes}
                      onChange={(e) =>
                        setFormData({ ...formData, notes: e.target.value })
                      }
                      placeholder="Share venue details, dietary requests, or roast preferences..."
                      className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#2B1608] placeholder:text-[#7A5036]/60"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={closeInquiryModal}
                      className="rounded-full border border-[#D0D5DA] bg-[#FFFFFF] px-5 py-2.5 text-xs font-semibold text-[#2B1608] hover:border-[#426680]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-[#0F5278] px-6 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680] sm:text-sm"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Submit Inquiry
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
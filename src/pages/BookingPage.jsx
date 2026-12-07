import React, { useState, useMemo } from "react";
import {
  CalendarDays,
  Clock,
  Users,
  Sparkles,
  Armchair,
  Sun,
  Trees,
  Lock,
  Check,
  CheckCircle2,
  AlertCircle,
  Copy,
  RotateCcw,
  MapPin,
  Phone,
  Info,
  ArrowRight,
} from "lucide-react";
import BrandMark from "../components/BrandMark";
import { CAFE_INFO } from "../data/homeData";
import {
  SEATING_ZONES,
  PARTY_SIZES,
  TIME_SLOT_GROUPS,
  SPECIAL_NOTE_PRESETS,
  BOOKING_POLICIES,
} from "../data/bookingData";

const ZONE_ICONS = {
  "indoor-lounge": Armchair,
  "window-bar": Sun,
  patio: Trees,
  "private-alcove": Lock,
};

function getTomorrowISO() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toLocaleDateString("en-CA");
}

function getTodayISO() {
  return new Date().toLocaleDateString("en-CA");
}

function formatReadableDate(isoString) {
  if (!isoString) return "Select a date";
  const [year, month, day] = isoString.split("-").map(Number);
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function BookingPage({ onNavigate }) {
  const [seatingZone, setSeatingZone] = useState("indoor-lounge");
  const [date, setDate] = useState(getTomorrowISO);
  const [timeSlot, setTimeSlot] = useState("9:00 AM");
  const [partySize, setPartySize] = useState(2);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [specialNotes, setSpecialNotes] = useState("");

  const [errors, setErrors] = useState({});
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const activeZone = useMemo(
    () => SEATING_ZONES.find((z) => z.id === seatingZone) || SEATING_ZONES[0],
    [seatingZone]
  );

  const activePartyLabel = useMemo(
    () =>
      PARTY_SIZES.find((p) => p.value === partySize)?.label ||
      `${partySize} Guests`,
    [partySize]
  );

  const handlePartySizeChange = (newSize) => {
    setPartySize(newSize);
    // Automatically shift Window Bar (max 2) to Indoor Lounge or Private Alcove if larger group selected
    if (newSize > 2 && seatingZone === "window-bar") {
      setSeatingZone(newSize >= 7 ? "private-alcove" : "indoor-lounge");
    } else if (newSize >= 7 && seatingZone !== "private-alcove") {
      setSeatingZone("private-alcove");
    }
  };

  const handleZoneChange = (zoneId) => {
    setSeatingZone(zoneId);
    const chosen = SEATING_ZONES.find((z) => z.id === zoneId);
    if (chosen && partySize > chosen.maxGuests) {
      setPartySize(chosen.maxGuests);
    }
  };

  const toggleNotePreset = (preset) => {
    setSpecialNotes((prev) => {
      if (prev.includes(preset)) {
        return prev
          .split(" · ")
          .filter((item) => item.trim() !== preset)
          .join(" · ");
      }
      return prev.trim() ? `${prev.trim()} · ${preset}` : preset;
    });
  };

  const validateForm = () => {
    const nextErrors = {};
    const today = getTodayISO();

    if (!date) {
      nextErrors.date = "Please choose a reservation date.";
    } else if (date < today) {
      nextErrors.date = "Please select today or an upcoming date.";
    }

    if (!timeSlot) {
      nextErrors.timeSlot = "Please select an arrival time slot.";
    }

    if (!guestName.trim() || guestName.trim().length < 2) {
      nextErrors.guestName = "Please enter the primary guest’s full name.";
    }

    if (
      !guestEmail.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())
    ) {
      nextErrors.guestEmail = "Please enter a valid email address for confirmation.";
    }

    const digitsOnly = guestPhone.replace(/\D/g, "");
    if (!guestPhone.trim() || digitsOnly.length < 7) {
      nextErrors.guestPhone = "Please enter a valid contact phone number.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setConfirmedBooking({
      reference: `DOC-${randomNum}`,
      zoneName: activeZone.name,
      zoneSubtitle: activeZone.subtitle,
      dateFormatted: formatReadableDate(date),
      timeSlot,
      partyLabel: activePartyLabel,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      guestPhone: guestPhone.trim(),
      specialNotes: specialNotes.trim(),
    });
    setCopiedSummary(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCopyConfirmation = () => {
    if (!confirmedBooking) return;
    const summaryText = [
      `Doc’s Coffee — Confirmed Reservation (${confirmedBooking.reference})`,
      `Guest: ${confirmedBooking.guestName} (${confirmedBooking.partyLabel})`,
      `Date & Time: ${confirmedBooking.dateFormatted} at ${confirmedBooking.timeSlot}`,
      `Seating: ${confirmedBooking.zoneName}`,
      `Location: ${CAFE_INFO.address}, ${CAFE_INFO.cityStateZip}`,
    ].join("\n");

    if (navigator?.clipboard) {
      navigator.clipboard.writeText(summaryText);
    }
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  const handleResetReservation = () => {
    setConfirmedBooking(null);
    setErrors({});
  };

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
              Table &amp; Private Lounge Reservations
            </div>

            <h1 className="font-editorial mt-5 text-4xl font-semibold text-[#2B1608] sm:text-5xl lg:text-6xl">
              {confirmedBooking
                ? "Your Table Is Reserved"
                : "Reserve Your Seat at the Dispensary"}
            </h1>

            <div className="mx-auto mt-4 h-px w-16 bg-[#426680]" />

            <p className="mt-5 text-base leading-relaxed text-[#7A5036] sm:text-lg">
              {confirmedBooking
                ? "We have logged your seating preferences and prepared your table pass below. We look forward to welcoming you."
                : "Select your preferred acoustic environment, arrival time, and party size for table service, quiet study, or a guided single-origin tasting."}
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: CONFIRMATION CARD OR INTERACTIVE FORM (Soft Off-White #F5F6F7)
      ====================================================================== */}
      <section className="bg-[#F5F6F7] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {confirmedBooking ? (
            /* ===============================================================
               CONFIRMED RESERVATION SUMMARY CARD
            ================================================================ */
            <div className="mx-auto max-w-2xl">
              <div className="overflow-hidden rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] shadow-sm">
                {/* Top Dispensary Pass Header */}
                <div className="flex flex-col justify-between gap-4 border-b border-[#D0D5DA] bg-[#E2E4E6]/60 px-6 py-6 sm:flex-row sm:items-center sm:px-8">
                  <div className="flex items-center gap-3.5">
                    <BrandMark size={48} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#A8CBE0]/80 px-2.5 py-0.5 text-xs font-semibold text-[#2B1608]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#0F5278]" />
                          Confirmed
                        </span>
                        <span className="tabular-prices text-xs font-semibold tracking-wider text-[#7A5036] uppercase">
                          Ref #{confirmedBooking.reference}
                        </span>
                      </div>
                      <h2 className="font-editorial mt-1 text-2xl font-semibold text-[#2B1608] sm:text-3xl">
                        {confirmedBooking.guestName}
                      </h2>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-[11px] font-semibold tracking-wider text-[#7A5036] uppercase">
                      Party Allocation
                    </p>
                    <p className="font-editorial text-xl font-semibold text-[#0F5278]">
                      {confirmedBooking.partyLabel}
                    </p>
                  </div>
                </div>

                {/* Reservation Details Grid */}
                <div className="space-y-6 p-6 sm:p-8">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] p-4">
                      <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#7A5036] uppercase">
                        <CalendarDays className="h-3.5 w-3.5 text-[#426680]" />
                        Date &amp; Arrival Window
                      </p>
                      <p className="mt-1.5 text-sm font-semibold text-[#2B1608]">
                        {confirmedBooking.dateFormatted}
                      </p>
                      <p className="tabular-prices mt-0.5 text-sm font-bold text-[#0F5278]">
                        {confirmedBooking.timeSlot}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] p-4">
                      <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#7A5036] uppercase">
                        <Armchair className="h-3.5 w-3.5 text-[#426680]" />
                        Seating Environment
                      </p>
                      <p className="mt-1.5 text-sm font-semibold text-[#2B1608]">
                        {confirmedBooking.zoneName}
                      </p>
                      <p className="mt-0.5 text-xs text-[#7A5036]">
                        {confirmedBooking.zoneSubtitle}
                      </p>
                    </div>
                  </div>

                  {/* Contact & Notes Summary */}
                  <div className="divide-y divide-[#D0D5DA] rounded-xl border border-[#D0D5DA] bg-[#FFFFFF] px-4">
                    <div className="flex flex-col justify-between gap-1 py-3 text-sm sm:flex-row">
                      <span className="text-[#7A5036]">Confirmation Sent To</span>
                      <span className="font-semibold text-[#2B1608]">
                        {confirmedBooking.guestEmail}
                      </span>
                    </div>
                    <div className="flex flex-col justify-between gap-1 py-3 text-sm sm:flex-row">
                      <span className="text-[#7A5036]">Contact Telephone</span>
                      <span className="tabular-prices font-semibold text-[#2B1608]">
                        {confirmedBooking.guestPhone}
                      </span>
                    </div>
                    <div className="flex flex-col justify-between gap-1 py-3 text-sm sm:flex-row">
                      <span className="text-[#7A5036]">Café Address</span>
                      <span className="font-semibold text-[#2B1608]">
                        {CAFE_INFO.address}, {CAFE_INFO.cityStateZip}
                      </span>
                    </div>
                    {confirmedBooking.specialNotes && (
                      <div className="py-3 text-sm">
                        <span className="block text-[#7A5036]">
                          Hospitality &amp; Dietary Notes
                        </span>
                        <p className="mt-1 font-medium text-[#2B1608]">
                          “{confirmedBooking.specialNotes}”
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleCopyConfirmation}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0F5278] px-6 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
                    >
                      {copiedSummary ? (
                        <>
                          <Check className="h-4 w-4" />
                          Pass Copied to Clipboard
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy Reservation Details
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleResetReservation}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-[#426680] bg-[#FFFFFF] px-6 py-3 text-sm font-semibold text-[#0F5278] transition-colors hover:border-[#0F5278] hover:bg-[#F5F6F7]"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Modify Booking
                    </button>
                  </div>

                  <div className="border-t border-[#D0D5DA] pt-4 text-center">
                    <button
                      type="button"
                      onClick={() => onNavigate("menu")}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5278] transition-colors hover:text-[#426680]"
                    >
                      Preview Seasonal Menu &amp; Pour-Over Flight Before Your Visit
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ===============================================================
               INTERACTIVE RESERVATION FORM + LIVE SUMMARY SIDEBAR
            ================================================================ */
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left Column: 3-Step Reservation Form */}
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-8 rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs sm:p-10 lg:col-span-8"
              >
                {/* STEP 1: SEATING PREFERENCE */}
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#426680] bg-[#F5F6F7] font-editorial text-xs font-semibold text-[#0F5278]">
                      01
                    </span>
                    <h2 className="font-editorial text-2xl font-semibold text-[#2B1608] sm:text-3xl">
                      Choose Seating Environment
                    </h2>
                  </div>
                  <p className="mt-1 text-sm text-[#7A5036]">
                    Select the atmosphere best suited to your visit.
                  </p>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {SEATING_ZONES.map((zone) => {
                      const IconComponent = ZONE_ICONS[zone.id] || Armchair;
                      const isSelected = seatingZone === zone.id;
                      return (
                        <button
                          key={zone.id}
                          type="button"
                          onClick={() => handleZoneChange(zone.id)}
                          aria-pressed={isSelected}
                          className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-all duration-200 ${
                            isSelected
                              ? "border-2 border-[#0F5278] bg-[#F5F6F7] shadow-2xs"
                              : "border-[#D0D5DA] bg-[#FFFFFF] hover:border-[#426680]"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`flex h-9 w-9 items-center justify-center rounded-full border ${
                                  isSelected
                                    ? "border-[#0F5278] bg-[#0F5278] text-[#FFFFFF]"
                                    : "border-[#426680] bg-[#F5F6F7] text-[#0F5278]"
                                }`}
                              >
                                <IconComponent className="h-4 w-4" />
                              </span>
                              <span className="tabular-prices text-xs font-semibold text-[#426680]">
                                {zone.capacityLabel}
                              </span>
                            </div>

                            <h3 className="font-editorial mt-3.5 text-xl font-semibold text-[#2B1608]">
                              {zone.name}
                            </h3>
                            <p className="text-xs font-medium text-[#7A5036]">
                              {zone.subtitle}
                            </p>
                            <p className="mt-2.5 text-xs leading-relaxed text-[#7A5036]">
                              {zone.description}
                            </p>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-1.5 pt-2">
                            {zone.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-[#A8CBE0]/65 px-2.5 py-0.5 text-[11px] font-semibold text-[#2B1608]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* STEP 2: DATE, PARTY SIZE & ARRIVAL TIME */}
                <div className="border-t border-[#D0D5DA] pt-8">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#426680] bg-[#F5F6F7] font-editorial text-xs font-semibold text-[#0F5278]">
                      02
                    </span>
                    <h2 className="font-editorial text-2xl font-semibold text-[#2B1608] sm:text-3xl">
                      Date, Party Size &amp; Time Slot
                    </h2>
                  </div>

                  {/* Date & Party Size Row */}
                  <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12">
                    <div className="md:col-span-5">
                      <label
                        htmlFor="booking-date"
                        className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#2B1608] uppercase"
                      >
                        <CalendarDays className="h-3.5 w-3.5 text-[#0F5278]" />
                        Reservation Date *
                      </label>
                      <input
                        id="booking-date"
                        type="date"
                        min={getTodayISO()}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="tabular-prices mt-2 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-4 py-2.5 text-sm font-medium text-[#2B1608]"
                      />
                      {errors.date && (
                        <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#7A5036]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#0F5278]" />
                          {errors.date}
                        </p>
                      )}
                    </div>

                    <div className="md:col-span-7">
                      <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#2B1608] uppercase">
                        <Users className="h-3.5 w-3.5 text-[#0F5278]" />
                        Party Size *
                      </span>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {PARTY_SIZES.map((option) => {
                          const isSelected = partySize === option.value;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => handlePartySizeChange(option.value)}
                              className={`tabular-prices rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                                isSelected
                                  ? "bg-[#0F5278] text-[#FFFFFF]"
                                  : "border border-[#D0D5DA] bg-[#F5F6F7] text-[#2B1608] hover:border-[#426680]"
                              }`}
                            >
                              {option.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Time Slot Groups */}
                  <div className="mt-6">
                    <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#2B1608] uppercase">
                      <Clock className="h-3.5 w-3.5 text-[#0F5278]" />
                      Select Arrival Time *
                    </span>

                    <div className="mt-3 space-y-4">
                      {TIME_SLOT_GROUPS.map((group) => (
                        <div key={group.period}>
                          <p className="text-xs font-medium text-[#7A5036]">
                            {group.period}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {group.slots.map((slot) => {
                              const isSlotSelected = timeSlot === slot;
                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  onClick={() => setTimeSlot(slot)}
                                  className={`tabular-prices rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                                    isSlotSelected
                                      ? "bg-[#0F5278] text-[#FFFFFF] shadow-2xs"
                                      : "border border-[#D0D5DA] bg-[#FFFFFF] text-[#2B1608] hover:border-[#426680] hover:bg-[#F5F6F7]"
                                  }`}
                                >
                                  {slot}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    {errors.timeSlot && (
                      <p className="mt-2 flex items-center gap-1 text-xs font-medium text-[#7A5036]">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#0F5278]" />
                        {errors.timeSlot}
                      </p>
                    )}
                  </div>
                </div>

                {/* STEP 3: GUEST CONTACT DETAILS & SPECIAL NOTES */}
                <div className="border-t border-[#D0D5DA] pt-8">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#426680] bg-[#F5F6F7] font-editorial text-xs font-semibold text-[#0F5278]">
                      03
                    </span>
                    <h2 className="font-editorial text-2xl font-semibold text-[#2B1608] sm:text-3xl">
                      Guest Details &amp; Notes
                    </h2>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="guest-name"
                        className="block text-xs font-semibold text-[#2B1608]"
                      >
                        Full Name *
                      </label>
                      <input
                        id="guest-name"
                        type="text"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Julian Mercer"
                        className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#2B1608] placeholder:text-[#7A5036]/60"
                      />
                      {errors.guestName && (
                        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#7A5036]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#0F5278]" />
                          {errors.guestName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="guest-email"
                        className="block text-xs font-semibold text-[#2B1608]"
                      >
                        Email Address *
                      </label>
                      <input
                        id="guest-email"
                        type="email"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="julian@example.com"
                        className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#2B1608] placeholder:text-[#7A5036]/60"
                      />
                      {errors.guestEmail && (
                        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#7A5036]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#0F5278]" />
                          {errors.guestEmail}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="guest-phone"
                        className="block text-xs font-semibold text-[#2B1608]"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="guest-phone"
                        type="tel"
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder="(503) 555-0148"
                        className="tabular-prices mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#2B1608] placeholder:text-[#7A5036]/60"
                      />
                      {errors.guestPhone && (
                        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#7A5036]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#0F5278]" />
                          {errors.guestPhone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Special Notes + One-Tap Hospitality Presets */}
                  <div className="mt-5">
                    <label
                      htmlFor="special-notes"
                      className="block text-xs font-semibold text-[#2B1608]"
                    >
                      Special Requests or Dietary Notes (Optional)
                    </label>

                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {SPECIAL_NOTE_PRESETS.map((preset) => {
                        const isIncluded = specialNotes.includes(preset);
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => toggleNotePreset(preset)}
                            className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                              isIncluded
                                ? "bg-[#0F5278] text-[#FFFFFF]"
                                : "bg-[#A8CBE0]/60 text-[#2B1608] hover:bg-[#A8CBE0]"
                            }`}
                          >
                            {isIncluded ? `✓ ${preset}` : `+ ${preset}`}
                          </button>
                        );
                      })}
                    </div>

                    <textarea
                      id="special-notes"
                      rows={3}
                      value={specialNotes}
                      onChange={(e) => setSpecialNotes(e.target.value)}
                      placeholder="Let us know about accessibility needs, stroller space, or single-origin tasting preferences..."
                      className="mt-2.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#2B1608] placeholder:text-[#7A5036]/60"
                    />
                  </div>
                </div>

                {/* Submit Bar */}
                <div className="flex flex-col items-center justify-between gap-4 border-t border-[#D0D5DA] pt-6 sm:flex-row">
                  <p className="text-xs text-[#7A5036]">
                    No deposit required for parties under 7 guests. Instant confirmation.
                  </p>
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F5278] px-8 py-3.5 text-sm font-semibold text-[#FFFFFF] shadow-xs transition-colors hover:bg-[#426680] sm:w-auto"
                  >
                    <CalendarDays className="h-4 w-4" />
                    Confirm Table Reservation
                  </button>
                </div>
              </form>

              {/* Right Column: Live Reservation Summary & House Policies */}
              <aside className="space-y-6 lg:col-span-4">
                {/* Live Summary Card */}
                <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs sm:p-7">
                  <div className="flex items-center justify-between border-b border-[#D0D5DA] pb-4">
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#7A5036] uppercase">
                        Live Itinerary
                      </p>
                      <h3 className="font-editorial text-2xl font-semibold text-[#2B1608]">
                        Reservation Summary
                      </h3>
                    </div>
                    <BrandMark size={40} />
                  </div>

                  <dl className="mt-5 space-y-4 text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-[#7A5036]">Seating Zone</dt>
                      <dd className="text-right font-semibold text-[#2B1608]">
                        {activeZone.name}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-[#7A5036]">Date</dt>
                      <dd className="text-right font-semibold text-[#2B1608]">
                        {formatReadableDate(date)}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-[#7A5036]">Arrival Time</dt>
                      <dd className="tabular-prices text-right font-bold text-[#0F5278]">
                        {timeSlot || "—"}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-[#7A5036]">Party Size</dt>
                      <dd className="tabular-prices text-right font-semibold text-[#2B1608]">
                        {activePartyLabel}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6 rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] p-4 text-xs">
                    <p className="flex items-center gap-1.5 font-semibold text-[#2B1608]">
                      <MapPin className="h-3.5 w-3.5 text-[#0F5278]" />
                      {CAFE_INFO.name} · {CAFE_INFO.address}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-[#7A5036]">
                      <Phone className="h-3.5 w-3.5 text-[#426680]" />
                      Need same-day assistance? Call {CAFE_INFO.phone}
                    </p>
                  </div>
                </div>

                {/* Hospitality Guidelines Card */}
                <div className="rounded-2xl border border-[#D0D5DA] bg-[#E2E4E6] p-6 sm:p-7">
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[#7A5036] uppercase">
                    <Info className="h-4 w-4 text-[#0F5278]" />
                    Table Service Notes
                  </div>
                  <h3 className="font-editorial mt-2 text-2xl font-semibold text-[#2B1608]">
                    Dispensary Etiquette
                  </h3>

                  <ul className="mt-4 space-y-4">
                    {BOOKING_POLICIES.map((policy) => (
                      <li
                        key={policy.title}
                        className="border-t border-[#D0D5DA] pt-3 first:border-t-0 first:pt-0"
                      >
                        <p className="text-xs font-semibold text-[#2B1608]">
                          {policy.title}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#7A5036]">
                          {policy.detail}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
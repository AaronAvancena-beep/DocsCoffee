import React, { useState, useEffect, useRef } from "react";
import {
  CalendarDays,
  Clock,
  Users,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Copy,
  Check,
  Sparkles,
  Phone,
  Mail,
} from "lucide-react";
import BrandMark from "../components/BrandMark";
import { CAFE_INFO } from "../data/homeData";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { useToast } from "../context/ToastContext";
import {
  sanitizeText,
  isValidEmail,
  isValidPhone,
  getSafeErrorMessage,
  startCooldown,
  getRemainingCooldown,
} from "../utils/security";

const RESERVATION_COOLDOWN_KEY = "create_reservation";
const RESERVATION_COOLDOWN_SECONDS = 15;

const SEATING_ZONES = [
  {
    id: "Sunlit Window Banquette",
    title: "Sunlit Window Banquette",
    capacity: "1 – 4 Guests",
    description:
      "Quiet morning light overlooking the street—ideal for reading, journaling, or unhurried conversation.",
  },
  {
    id: "Pour-Over Tasting Bar",
    title: "Pour-Over Tasting Bar",
    capacity: "1 – 2 Guests",
    description:
      "Front-row counter seating beside our ceramic V60 station with guided single-origin tasting notes.",
  },
  {
    id: "Dispensary Study Table",
    title: "Dispensary Study Table",
    capacity: "2 – 6 Guests",
    description:
      "Spacious solid-oak communal table with discreet power access and soft acoustic dampening.",
  },
  {
    id: "Garden Courtyard Patio",
    title: "Garden Courtyard Patio",
    capacity: "1 – 4 Guests",
    description:
      "Shaded open-air seating surrounded by potted botanicals and fresh morning air.",
  },
];

const TIME_SLOTS = [
  "07:30 AM",
  "08:30 AM",
  "09:30 AM",
  "10:30 AM",
  "11:30 AM",
  "01:00 PM",
  "02:30 PM",
  "04:00 PM",
];

function getTodayDateString() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().split("T")[0];
}

export default function BookingPage({ onNavigate }) {
  const { showToast } = useToast();
  const todayStr = getTodayDateString();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState(todayStr);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[2]);
  const [partySize, setPartySize] = useState(2);
  const [seatingPreference, setSeatingPreference] = useState(
    SEATING_ZONES[0].id
  );
  const [notes, setNotes] = useState("");
  const [honeypot, setHoneypot] = useState(""); // Anti-bot trap field

  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(() =>
    getRemainingCooldown(RESERVATION_COOLDOWN_KEY)
  );

  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [copiedPass, setCopiedPass] = useState(false);

  // Sync 15-second cooldown countdown
  useEffect(() => {
    const syncTimer = () => {
      setCooldownSeconds(getRemainingCooldown(RESERVATION_COOLDOWN_KEY));
    };
    syncTimer();
    const interval = setInterval(syncTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    // 1. Honeypot trap: silently abort without calling Supabase if filled
    if (honeypot.trim() !== "") {
      return;
    }

    // 2. Submit lock & cooldown check
    if (submitLockRef.current || submitting) {
      return;
    }

    const activeCooldown = getRemainingCooldown(RESERVATION_COOLDOWN_KEY);
    if (activeCooldown > 0) {
      setCooldownSeconds(activeCooldown);
      setFormError(
        `Please wait ${activeCooldown} second${activeCooldown === 1 ? "" : "s"} before submitting another reservation.`
      );
      return;
    }

    // 3. Sanitize & validate all inputs
    const cleanName = sanitizeText(fullName, { maxLength: 80 });
    const cleanEmail = sanitizeText(email, { maxLength: 120 }).toLowerCase();
    const cleanPhone = sanitizeText(phone, { maxLength: 25 });
    const cleanNotes = sanitizeText(notes, { maxLength: 300 });
    const cleanSeating = sanitizeText(seatingPreference, { maxLength: 60 });
    const cleanSlot = sanitizeText(timeSlot, { maxLength: 30 });
    const numericParty = Number(partySize);

    if (cleanName.length < 2) {
      setFormError("Please enter your full name (2–80 characters).");
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      setFormError("Please enter a valid email address for confirmation.");
      return;
    }

    if (!isValidPhone(cleanPhone)) {
      setFormError("Please enter a valid contact phone number (7–25 digits).");
      return;
    }

    if (!date) {
      setFormError("Please select your preferred reservation date.");
      return;
    }

    if (Number.isNaN(numericParty) || numericParty < 1 || numericParty > 20) {
      setFormError("Party size must be between 1 and 20 guests.");
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setFormError("Online reservations are temporarily unavailable. Please call the café directly.");
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);

    try {
      const payload = {
        full_name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        date,
        time_slot: cleanSlot,
        party_size: numericParty,
        seating_preference: cleanSeating,
        notes: cleanNotes,
        status: "pending",
      };

      const { error } = await supabase.from("reservations").insert([payload]);

      if (error) throw error;

      // Start 15-second client cooldown
      startCooldown(RESERVATION_COOLDOWN_KEY, RESERVATION_COOLDOWN_SECONDS);
      setCooldownSeconds(RESERVATION_COOLDOWN_SECONDS);

      setConfirmedBooking(payload);
      showToast({
        title: "Reservation Request Received",
        message: `Table for ${payload.party_size} requested on ${payload.date} at ${payload.time_slot}.`,
        type: "success",
      });
    } catch (err) {
      const safeMsg = getSafeErrorMessage(
        err,
        "Unable to submit your table reservation right now. Please try again shortly."
      );
      setFormError(safeMsg);
      showToast({
        title: safeMsg.toLowerCase().includes("too many requests")
          ? "Rate Limit Reached"
          : "Reservation Failed",
        message: safeMsg,
        type: "error",
      });
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  const handleCopyConfirmation = () => {
    if (!confirmedBooking) return;
    const summary = [
      `Doc’s Coffee — Table Reservation Request`,
      `Guest: ${confirmedBooking.full_name} (${confirmedBooking.party_size} Guests)`,
      `Date & Time: ${confirmedBooking.date} at ${confirmedBooking.time_slot}`,
      `Seating Zone: ${confirmedBooking.seating_preference}`,
      `Status: Pending Host Confirmation`,
    ].join("\n");

    if (navigator?.clipboard) {
      navigator.clipboard.writeText(summary);
    }
    setCopiedPass(true);
    setTimeout(() => setCopiedPass(false), 2500);
  };

  const handleResetForm = () => {
    setConfirmedBooking(null);
    setNotes("");
    setFormError("");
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
              <Sparkles className="h-3.5 w-3.5 text-[#0F5278]" />
              Unhurried Seating &amp; Tasting Flights
            </div>

            <h1 className="font-editorial mt-5 text-4xl font-semibold text-[#2B1608] sm:text-5xl lg:text-6xl">
              Reserve a Table
            </h1>

            <div className="mx-auto mt-4 h-px w-16 bg-[#426680]" />

            <p className="mt-5 text-base leading-relaxed text-[#7A5036] sm:text-lg">
              Reserve your preferred corner of the dispensary—from sunlit window banquettes to front-row seats at our ceramic pour-over bar.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: RESERVATION FORM & CAFE DETAILS (Soft Off-White #F5F6F7)
      ====================================================================== */}
      <section className="border-b border-[#D0D5DA] bg-[#F5F6F7] py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            {confirmedBooking ? (
              <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-7 shadow-2xs sm:p-10">
                <div className="flex items-center justify-between border-b border-[#D0D5DA] pb-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#426680] bg-[#A8CBE0]/60 text-[#0F5278]">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="inline-block rounded-full bg-[#A8CBE0]/75 px-3 py-0.5 text-[11px] font-bold tracking-wider text-[#2B1608] uppercase">
                        Request Logged
                      </span>
                      <h2 className="font-editorial mt-1 text-3xl font-semibold text-[#2B1608]">
                        Reservation Pass
                      </h2>
                    </div>
                  </div>
                  <BrandMark size={44} />
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[#7A5036]">
                  Thank you,{" "}
                  <strong className="text-[#2B1608]">
                    {confirmedBooking.full_name}
                  </strong>
                  . Your table request has been sent directly to our host desk. We hold reserved tables for 15 minutes past your scheduled arrival.
                </p>

                <dl className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-[#D0D5DA] bg-[#F5F6F7] p-5 sm:grid-cols-2">
                  <div>
                    <dt className="text-[11px] font-semibold tracking-wider text-[#7A5036] uppercase">
                      Date &amp; Arrival Time
                    </dt>
                    <dd className="tabular-prices mt-1 text-sm font-bold text-[#2B1608]">
                      {confirmedBooking.date} · {confirmedBooking.time_slot}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] font-semibold tracking-wider text-[#7A5036] uppercase">
                      Party Size
                    </dt>
                    <dd className="tabular-prices mt-1 text-sm font-bold text-[#2B1608]">
                      {confirmedBooking.party_size}{" "}
                      {confirmedBooking.party_size === 1 ? "Guest" : "Guests"}
                    </dd>
                  </div>

                  <div className="sm:col-span-2">
                    <dt className="text-[11px] font-semibold tracking-wider text-[#7A5036] uppercase">
                      Preferred Seating Zone
                    </dt>
                    <dd className="mt-1 text-sm font-bold text-[#0F5278]">
                      {confirmedBooking.seating_preference}
                    </dd>
                  </div>

                  {confirmedBooking.notes && (
                    <div className="sm:col-span-2">
                      <dt className="text-[11px] font-semibold tracking-wider text-[#7A5036] uppercase">
                        Special Notes
                      </dt>
                      <dd className="mt-1 text-xs text-[#2B1608]">
                        {confirmedBooking.notes}
                      </dd>
                    </div>
                  )}
                </dl>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleCopyConfirmation}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#426680] bg-[#FFFFFF] px-5 py-3 text-xs font-semibold text-[#0F5278] transition-colors hover:bg-[#F5F6F7]"
                  >
                    {copiedPass ? (
                      <>
                        <Check className="h-4 w-4" />
                        Details Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copy Reservation Summary
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0F5278] px-5 py-3 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
                  >
                    Book Another Table
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs sm:p-9"
              >
                {/* Hidden Honeypot Anti-Bot Field */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none fixed -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                >
                  <label htmlFor="booking-website-url">Website</label>
                  <input
                    id="booking-website-url"
                    name="website_url"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="border-b border-[#D0D5DA] pb-5">
                  <span className="text-xs font-semibold tracking-[0.16em] text-[#7A5036] uppercase">
                    Direct Table Dispatch
                  </span>
                  <h2 className="font-editorial mt-1 text-3xl font-semibold text-[#2B1608]">
                    Guest &amp; Seating Details
                  </h2>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#7A5036]/45 bg-[#F5F6F7] p-3.5 text-xs text-[#2B1608]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#7A5036]" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="mt-6 space-y-5">
                  {/* Date & Party Size */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="res-date"
                        className="flex items-center gap-1.5 text-xs font-semibold text-[#2B1608]"
                      >
                        <CalendarDays className="h-3.5 w-3.5 text-[#0F5278]" />
                        Reservation Date *
                      </label>
                      <input
                        id="res-date"
                        type="date"
                        min={todayStr}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="tabular-prices mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#2B1608]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="res-party"
                        className="flex items-center gap-1.5 text-xs font-semibold text-[#2B1608]"
                      >
                        <Users className="h-3.5 w-3.5 text-[#0F5278]" />
                        Party Size *
                      </label>
                      <select
                        id="res-party"
                        value={partySize}
                        onChange={(e) => setPartySize(Number(e.target.value))}
                        className="tabular-prices mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#2B1608]"
                      >
                        {[1, 2, 3, 4, 5, 6, 8].map((count) => (
                          <option key={count} value={count}>
                            {count} {count === 1 ? "Guest" : "Guests"}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Time Slot Pills */}
                  <div>
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-[#2B1608]">
                      <Clock className="h-3.5 w-3.5 text-[#0F5278]" />
                      Preferred Arrival Time *
                    </span>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {TIME_SLOTS.map((slot) => {
                        const active = timeSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setTimeSlot(slot)}
                            className={`tabular-prices rounded-xl border py-2 text-xs font-semibold transition-colors ${
                              active
                                ? "border-[#0F5278] bg-[#0F5278] text-[#FFFFFF]"
                                : "border-[#D0D5DA] bg-[#F5F6F7] text-[#2B1608] hover:border-[#426680]"
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Seating Zone Cards */}
                  <div>
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-[#2B1608]">
                      <MapPin className="h-3.5 w-3.5 text-[#0F5278]" />
                      Seating Preference *
                    </span>
                    <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {SEATING_ZONES.map((zone) => {
                        const active = seatingPreference === zone.id;
                        return (
                          <button
                            key={zone.id}
                            type="button"
                            onClick={() => setSeatingPreference(zone.id)}
                            className={`rounded-xl border p-3.5 text-left transition-all ${
                              active
                                ? "border-[#0F5278] bg-[#A8CBE0]/30"
                                : "border-[#D0D5DA] bg-[#F5F6F7] hover:border-[#426680]"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#2B1608]">
                                {zone.title}
                              </span>
                              <span className="rounded-full bg-[#FFFFFF] px-2 py-0.5 text-[10px] font-semibold text-[#0F5278]">
                                {zone.capacity}
                              </span>
                            </div>
                            <p className="mt-1.5 text-[11px] leading-relaxed text-[#7A5036]">
                              {zone.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Contact Inputs */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="res-name"
                        className="block text-xs font-semibold text-[#2B1608]"
                      >
                        Full Name *
                      </label>
                      <input
                        id="res-name"
                        type="text"
                        maxLength={80}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Aaron Avanceña"
                        className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#2B1608]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="res-email"
                        className="block text-xs font-semibold text-[#2B1608]"
                      >
                        Email Address *
                      </label>
                      <input
                        id="res-email"
                        type="email"
                        maxLength={120}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="guest@example.com"
                        className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#2B1608]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="res-phone"
                        className="block text-xs font-semibold text-[#2B1608]"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="res-phone"
                        type="tel"
                        maxLength={25}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(555) 234-5678"
                        className="tabular-prices mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#2B1608]"
                      />
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="res-notes"
                        className="block text-xs font-semibold text-[#2B1608]"
                      >
                        Occasion, Dietary Needs, or Event Inquiry (Optional)
                      </label>
                      <span className="tabular-prices text-[11px] text-[#7A5036]">
                        {notes.length}/300
                      </span>
                    </div>
                    <textarea
                      id="res-notes"
                      rows={2}
                      maxLength={300}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Pour-over flight request, stroller space, or private catering inquiry..."
                      className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || cooldownSeconds > 0}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0F5278] px-6 py-3.5 text-sm font-semibold text-[#FFFFFF] shadow-xs transition-colors hover:bg-[#426680] disabled:cursor-not-allowed disabled:opacity-65"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Confirming Availability...
                      </>
                    ) : cooldownSeconds > 0 ? (
                      <>
                        <Clock className="h-4 w-4" />
                        Please wait {cooldownSeconds}s...
                      </>
                    ) : (
                      <>
                        <CalendarDays className="h-4 w-4" />
                        Request Table Reservation
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right 5 Columns: Dispensary Hours & Private Group Info */}
          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs sm:p-8">
              <span className="text-xs font-semibold tracking-[0.16em] text-[#7A5036] uppercase">
                Visit the Roastery
              </span>
              <h3 className="font-editorial mt-1 text-2xl font-semibold text-[#2B1608]">
                Hours &amp; Location
              </h3>

              <ul className="mt-4 divide-y divide-[#D0D5DA] text-sm">
                {CAFE_INFO.hours.map((slot) => (
                  <li
                    key={slot.days}
                    className="flex items-center justify-between py-3"
                  >
                    <span className="font-medium text-[#2B1608]">
                      {slot.days}
                    </span>
                    <span className="tabular-prices text-[#7A5036]">
                      {slot.time}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-2.5 border-t border-[#D0D5DA] pt-4 text-xs text-[#2B1608]">
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5278]" />
                  <span>
                    {CAFE_INFO.address}, {CAFE_INFO.cityStateZip}
                  </span>
                </p>
                <p className="tabular-prices flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-[#0F5278]" />
                  <span>{CAFE_INFO.phone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-[#0F5278]" />
                  <span>{CAFE_INFO.email}</span>
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#D0D5DA] bg-[#E2E4E6] p-6 sm:p-8">
              <span className="inline-block rounded-full bg-[#A8CBE0]/75 px-3 py-1 text-xs font-semibold text-[#2B1608]">
                Private Gatherings &amp; Workshops
              </span>
              <h3 className="font-editorial mt-3 text-2xl font-semibold text-[#2B1608]">
                Planning a Tasting or Mobile Bar?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#7A5036]">
                Explore our private espresso cart catering packages and weekend sensory calibration classes before finalizing your date.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("products")}
                className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#426680] bg-[#FFFFFF] px-5 py-2.5 text-xs font-semibold text-[#0F5278] transition-colors hover:bg-[#0F5278] hover:text-[#FFFFFF]"
              >
                View Catering &amp; Workshops
              </button>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
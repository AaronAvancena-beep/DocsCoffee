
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
  Coffee,
  ArrowRight,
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

import "./BookingPage.css";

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
  const [honeypot, setHoneypot] = useState("");

  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  const [cooldownSeconds, setCooldownSeconds] = useState(() =>
    getRemainingCooldown(RESERVATION_COOLDOWN_KEY)
  );

  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [copiedPass, setCopiedPass] = useState(false);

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

    if (honeypot.trim() !== "") {
      return;
    }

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

    if (
      Number.isNaN(numericParty) ||
      numericParty < 1 ||
      numericParty > 20
    ) {
      setFormError("Party size must be between 1 and 20 guests.");
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setFormError(
        "Online reservations are temporarily unavailable. Please call the café directly."
      );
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

      const { error } = await supabase
        .from("reservations")
        .insert([payload]);

      if (error) throw error;

      startCooldown(
        RESERVATION_COOLDOWN_KEY,
        RESERVATION_COOLDOWN_SECONDS
      );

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
    <main className="booking-page">
      {/* HERO */}
      <section className="booking-hero">
        <div className="booking-hero-pattern" aria-hidden="true">
          <span className="booking-pattern-circle circle-one" />
          <span className="booking-pattern-circle circle-two" />
          <span className="booking-pattern-circle circle-three" />
        </div>

        <div className="booking-hero-inner">
          <div className="booking-hero-copy">
            <span className="booking-eyebrow">
              <Sparkles size={15} />
              Your Spot at Doc's
            </span>

            <h1>
              Good coffee.
              <br />
              <span>Good company.</span>
              <br />
              Your table awaits.
            </h1>

            <p>
              Planning a coffee date, a quiet afternoon, or a get-together?
              Let us know when you're coming and where you'd like to sit.
            </p>

            <div className="booking-hero-note">
              <CalendarDays size={17} />
              <span>Choose your date, time, and preferred seating.</span>
            </div>
          </div>

          <div className="booking-hero-art">
            <div className="booking-art-circle booking-art-circle-back" />
            <div className="booking-art-circle booking-art-circle-front" />

            <div className="booking-art-card">
              <div className="booking-art-icon">
                <Coffee size={54} strokeWidth={1.35} />
              </div>
              <span className="booking-art-small">MAKE TIME FOR</span>
              <strong>Good Moments</strong>
              <span className="booking-art-caption">
                A seat is waiting for you.
              </span>
            </div>

            <div className="booking-art-sticker">
              <Sparkles size={17} />
              <span>See you soon!</span>
            </div>
          </div>
        </div>
      </section>

      {/* ACCENT STRIP */}
      <div className="booking-color-strip" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* BOOKING CONTENT */}
      <section className="booking-content">
        <div className="booking-layout">
          {/* LEFT: FORM OR CONFIRMATION */}
          <div className="booking-main-column">
            {confirmedBooking ? (
              <section className="booking-confirmation">
                <div className="confirmation-top">
                  <div className="confirmation-icon">
                    <CheckCircle2 size={30} />
                  </div>

                  <div>
                    <span className="booking-section-label">
                      Request Logged
                    </span>
                    <h2>Your Reservation Pass</h2>
                  </div>

                  <div className="confirmation-brand">
                    <BrandMark size={48} />
                  </div>
                </div>

                <div className="confirmation-message">
                  <h3>
                    Thank you, {confirmedBooking.full_name}!
                  </h3>
                  <p>
                    Your table request has been sent. Your reservation is
                    currently pending host confirmation.
                  </p>
                </div>

                <div className="confirmation-status">
                  <span className="status-dot" />
                  Pending Host Confirmation
                </div>

                <dl className="confirmation-details">
                  <div className="confirmation-detail">
                    <dt>
                      <CalendarDays size={15} />
                      Date & Arrival Time
                    </dt>
                    <dd>
                      {confirmedBooking.date} · {confirmedBooking.time_slot}
                    </dd>
                  </div>

                  <div className="confirmation-detail">
                    <dt>
                      <Users size={15} />
                      Party Size
                    </dt>
                    <dd>
                      {confirmedBooking.party_size}{" "}
                      {confirmedBooking.party_size === 1 ? "Guest" : "Guests"}
                    </dd>
                  </div>

                  <div className="confirmation-detail full-detail">
                    <dt>
                      <MapPin size={15} />
                      Preferred Seating Zone
                    </dt>
                    <dd>{confirmedBooking.seating_preference}</dd>
                  </div>

                  {confirmedBooking.notes && (
                    <div className="confirmation-detail full-detail">
                      <dt>Special Notes</dt>
                      <dd>{confirmedBooking.notes}</dd>
                    </div>
                  )}
                </dl>

                <div className="confirmation-actions">
                  <button
                    type="button"
                    onClick={handleCopyConfirmation}
                    className="booking-button booking-button-outline"
                  >
                    {copiedPass ? (
                      <>
                        <Check size={17} />
                        Details Copied
                      </>
                    ) : (
                      <>
                        <Copy size={17} />
                        Copy Reservation Summary
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="booking-button booking-button-primary"
                  >
                    Book Another Table
                    <ArrowRight size={17} />
                  </button>
                </div>
              </section>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="booking-form"
              >
                {/* HONEYPOT */}
                <div
                  aria-hidden="true"
                  className="booking-honeypot"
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

                <div className="booking-form-heading">
                  <div>
                    <span className="booking-section-label">
                      Let's Get You Settled
                    </span>
                    <h2>Guest & Seating Details</h2>
                    <p>
                      Fill in the details below to request your table.
                    </p>
                  </div>

                  <div className="booking-form-heading-icon">
                    <CalendarDays size={27} />
                  </div>
                </div>

                {formError && (
                  <div className="booking-error" role="alert">
                    <AlertCircle size={19} />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="booking-form-body">
                  {/* DATE AND PARTY SIZE */}
                  <div className="booking-field-grid">
                    <div className="booking-field">
                      <label htmlFor="res-date">
                        <CalendarDays size={16} />
                        Reservation Date *
                      </label>
                      <input
                        id="res-date"
                        type="date"
                        min={todayStr}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                      />
                    </div>

                    <div className="booking-field">
                      <label htmlFor="res-party">
                        <Users size={16} />
                        Party Size *
                      </label>
                      <select
                        id="res-party"
                        value={partySize}
                        onChange={(e) =>
                          setPartySize(Number(e.target.value))
                        }
                      >
                        {[1, 2, 3, 4, 5, 6, 8].map((count) => (
                          <option key={count} value={count}>
                            {count} {count === 1 ? "Guest" : "Guests"}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* TIME SLOTS */}
                  <div className="booking-field-section">
                    <div className="booking-field-title">
                      <Clock size={17} />
                      Preferred Arrival Time *
                    </div>

                    <div className="booking-time-grid">
                      {TIME_SLOTS.map((slot) => {
                        const active = timeSlot === slot;

                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setTimeSlot(slot)}
                            className={`booking-time-option ${
                              active ? "active" : ""
                            }`}
                            aria-pressed={active}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* SEATING */}
                  <div className="booking-field-section">
                    <div className="booking-field-title">
                      <MapPin size={17} />
                      Seating Preference *
                    </div>

                    <div className="booking-seating-grid">
                      {SEATING_ZONES.map((zone, index) => {
                        const active = seatingPreference === zone.id;

                        return (
                          <button
                            key={zone.id}
                            type="button"
                            onClick={() => setSeatingPreference(zone.id)}
                            className={`booking-seating-card seating-card-${index + 1} ${
                              active ? "active" : ""
                            }`}
                            aria-pressed={active}
                          >
                            <div className="seating-card-top">
                              <span className="seating-card-number">
                                0{index + 1}
                              </span>

                              <span className="seating-capacity">
                                {zone.capacity}
                              </span>
                            </div>

                            <h3>{zone.title}</h3>
                            <p>{zone.description}</p>

                            <span className="seating-select-indicator">
                              {active ? (
                                <>
                                  <CheckCircle2 size={16} />
                                  Selected
                                </>
                              ) : (
                                "Choose this seat"
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* CONTACT DETAILS */}
                  <div className="booking-field-section">
                    <div className="booking-field-title">
                      <Users size={17} />
                      Your Contact Information
                    </div>

                    <div className="booking-contact-grid">
                      <div className="booking-field">
                        <label htmlFor="res-name">Full Name *</label>
                        <input
                          id="res-name"
                          type="text"
                          maxLength={80}
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Your full name"
                        />
                      </div>

                      <div className="booking-field">
                        <label htmlFor="res-email">Email Address *</label>
                        <input
                          id="res-email"
                          type="email"
                          maxLength={120}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="guest@example.com"
                        />
                      </div>

                      <div className="booking-field">
                        <label htmlFor="res-phone">Phone Number *</label>
                        <input
                          id="res-phone"
                          type="tel"
                          maxLength={25}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Your contact number"
                        />
                      </div>
                    </div>
                  </div>

                  {/* NOTES */}
                  <div className="booking-field">
                    <div className="booking-notes-heading">
                      <label htmlFor="res-notes">
                        Special Requests or Notes
                      </label>
                      <span>{notes.length}/300</span>
                    </div>

                    <textarea
                      id="res-notes"
                      rows={3}
                      maxLength={300}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Let us know about any special requests or additional details..."
                    />
                  </div>

                  {/* SUBMIT */}
                  <button
                    type="submit"
                    disabled={submitting || cooldownSeconds > 0}
                    className="booking-submit-button"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={18} className="booking-spinner" />
                        Confirming Availability...
                      </>
                    ) : cooldownSeconds > 0 ? (
                      <>
                        <Clock size={18} />
                        Please wait {cooldownSeconds}s...
                      </>
                    ) : (
                      <>
                        <CalendarDays size={18} />
                        Request Table Reservation
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>

                  <p className="booking-form-disclaimer">
                    Your request will be marked as pending until confirmed
                    by the café.
                  </p>
                </div>
              </form>
            )}
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="booking-sidebar">
            {/* HOURS AND LOCATION */}
            <section className="booking-info-card">
              <div className="booking-info-card-heading">
                <div>
                  <span className="booking-section-label">
                    Come Visit Us
                  </span>
                  <h2>Hours & Location</h2>
                </div>

                <div className="booking-info-icon">
                  <Coffee size={24} />
                </div>
              </div>

              <div className="booking-open-label">
                <span className="status-dot" />
                Open Every Day
              </div>

              <ul className="booking-hours-list">
                {CAFE_INFO.hours.map((slot) => (
                  <li key={slot.days}>
                    <span>{slot.days}</span>
                    <strong>{slot.time}</strong>
                  </li>
                ))}
              </ul>

              <div className="booking-contact-list">
                <div>
                  <MapPin size={18} />
                  <span>
                    {CAFE_INFO.address}
                    {CAFE_INFO.address && CAFE_INFO.cityStateZip ? ", " : ""}
                    {CAFE_INFO.cityStateZip}
                  </span>
                </div>

                <div>
                  <Phone size={18} />
                  <span>{CAFE_INFO.phone}</span>
                </div>

                <div>
                  <Mail size={18} />
                  <span>{CAFE_INFO.email}</span>
                </div>
              </div>
            </section>

            {/* SECONDARY CTA */}
            <section className="booking-sidebar-promo">
              <div className="booking-promo-decoration" aria-hidden="true">
                <span />
                <span />
              </div>

              <span className="booking-promo-label">
                More Than Just a Coffee Date
              </span>

              <h3>
                Planning a gathering?
              </h3>

              <p>
                Take a look at our available products and services for your
                next get-together.
              </p>

              <button
                type="button"
                onClick={() => onNavigate("products")}
                className="booking-promo-button"
              >
                Explore Products & Services
                <ArrowRight size={17} />
              </button>
            </section>

            {/* SMALL REMINDER */}
            <div className="booking-sidebar-note">
              <Sparkles size={19} />
              <p>
                <strong>A little reminder</strong>
                <span>
                  Please double-check your booking details before submitting
                  your reservation request.
                </span>
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

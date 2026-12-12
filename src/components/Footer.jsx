
import React, { useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  QrCode,
  Wifi,
  Check,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import BrandMark from "./BrandMark";
import { CAFE_INFO } from "../data/homeData";
import { useToast } from "../context/ToastContext";
import "./Footer.css";

const FOOTER_QUICK_LINKS = [
  { label: "Seasonal Menu", page: "menu" },
  { label: "Roast Journal & Beans", page: "products" },
  { label: "Book a Table", page: "booking" },
];

export default function Footer({ onNavigate }) {
  const [copiedNfc, setCopiedNfc] = useState(false);
  const { showToast } = useToast();

  const handleCopyNfcLink = () => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(`https://${CAFE_INFO.nfcSlug}`);
    }

    setCopiedNfc(true);

    showToast({
      title: "Table NFC Link Copied",
      message: `Copied https://${CAFE_INFO.nfcSlug} to clipboard.`,
      type: "success",
      duration: 3000,
    });

    setTimeout(() => setCopiedNfc(false), 2500);
  };

  return (
    <footer className="site-footer">
      <div className="site-footer-inner mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">

          {/* Column 1: Brand Identity */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => onNavigate("home")}
              className="flex items-center gap-3 text-left"
            >
              <BrandMark size={42} />

              <div>
                <p className="text-2xl font-bold leading-none text-[#2C130B] normal-case">
                {CAFE_INFO.name}
              </p>

                <p className="mt-1 text-[11px] font-semibold tracking-[0.16em] text-[#4A2413] uppercase">
                  {CAFE_INFO.tagline}
                </p>
              </div>
            </button>

            <p className="text-sm leading-relaxed text-[#4A2413]">
              Small-batch single-origin roasting paired with restorative,
              unhurried hospitality. Crafted daily with diagnostic care.
            </p>

            <div className="footer-roasting-badge inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold text-[#214371]">
              <span className="h-2 w-2 rounded-full bg-[#184E77]" />
              Roasting Fresh Tue &amp; Fri
            </div>
          </div>

          {/* Column 2: Hours */}
          <div>
            <h3 className="font-editorial text-xl font-semibold text-[#2C130B]">
              Café Hours
            </h3>

            <div className="footer-heading-line mt-3 h-px w-10" />

            <ul className="mt-4 space-y-3 text-sm">
              {CAFE_INFO.hours.map((slot) => (
                <li key={slot.days} className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#214371]" />

                  <div>
                    <p className="font-semibold text-[#2C130B]">
                      {slot.days}
                    </p>
                    <p className="tabular-prices text-[#4A2413]">
                      {slot.time}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => onNavigate("booking")}
              className="footer-text-link mt-4 inline-flex items-center gap-1 text-xs font-bold tracking-wide uppercase"
            >
              Book Lounge Seating
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Column 3: Location & Contact */}
          <div>
            <h3 className="font-editorial text-xl font-semibold text-[#2C130B]">
              Location &amp; Contact
            </h3>

            <div className="footer-heading-line mt-3 h-px w-10" />

            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#214371]" />

                <span className="text-[#2C130B]">
                  {CAFE_INFO.address}
                  <br />
                  <span className="text-[#4A2413]">
                    {CAFE_INFO.cityStateZip}
                  </span>
                </span>
              </li>

              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#214371]" />

                <a
                  href={`tel:${CAFE_INFO.phone.replace(/[^0-9]/g, "")}`}
                  className="tabular-prices footer-contact-link"
                >
                  {CAFE_INFO.phone}
                </a>
              </li>

              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#214371]" />

                <a
                  href={`mailto:${CAFE_INFO.email}`}
                  className="footer-contact-link break-all"
                >
                  {CAFE_INFO.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: NFC / QR Table & Quick Links */}
          <div>
            <h3 className="font-editorial text-xl font-semibold text-[#2C130B]">
              Table NFC &amp; Dispatch
            </h3>

            <div className="footer-heading-line mt-3 h-px w-10" />

            <div className="footer-nfc-card mt-4 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="footer-nfc-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
                  <QrCode className="h-5 w-5" />
                </div>

                <div>
                  <p className="text-xs font-bold text-[#2C130B]">
                    In-Café NFC / QR Access
                  </p>

                  <p className="text-xs text-[#4A2413]">
                    Tap any table coaster for instant menu
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyNfcLink}
                className="footer-nfc-button mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-all"
              >
                {copiedNfc ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Table Link Copied
                  </>
                ) : (
                  <>
                    <Wifi className="h-3.5 w-3.5 rotate-90" />
                    {CAFE_INFO.nfcSlug}
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {FOOTER_QUICK_LINKS.map((link) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => onNavigate(link.page)}
                  className="footer-quick-link rounded-full px-3 py-1 text-xs font-semibold transition-all"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Navigation and Legal Strip */}
        <div className="footer-bottom mt-12 flex flex-col items-center justify-between gap-4 pt-6 text-xs sm:flex-row">
          <p className="text-center sm:text-left">
            © {new Date().getFullYear()} Docs Coffee Roasters LLC. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6">
            <button
              type="button"
              onClick={() => onNavigate("home")}
              className="footer-bottom-link"
            >
              Home
            </button>

            <button
              type="button"
              onClick={() => onNavigate("menu")}
              className="footer-bottom-link"
            >
              Menu &amp; Price List
            </button>

            <button
              type="button"
              onClick={() => onNavigate("products")}
              className="footer-bottom-link"
            >
              Products &amp; Services
            </button>

            <button
              type="button"
              onClick={() => onNavigate("booking")}
              className="footer-bottom-link"
            >
              Reservations
            </button>

            <span aria-hidden="true" className="text-[#7A5036]/50">
              |
            </span>

            <button
              type="button"
              onClick={() => onNavigate("admin")}
              className="footer-staff-link inline-flex items-center gap-1 font-semibold"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Staff Login
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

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
    <footer className="border-t border-[#D0D5DA] bg-[#FFFFFF] text-[#2B1608]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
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
                <p className="font-editorial text-2xl font-semibold leading-none text-[#2B1608]">
                  {CAFE_INFO.name}
                </p>
                <p className="mt-1 text-[11px] font-medium tracking-[0.16em] text-[#7A5036] uppercase">
                  {CAFE_INFO.tagline}
                </p>
              </div>
            </button>
            <p className="text-sm leading-relaxed text-[#7A5036]">
              Small-batch single-origin roasting paired with restorative, unhurried hospitality. Crafted daily with diagnostic care.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#A8CBE0]/55 px-3 py-1 text-xs font-semibold text-[#2B1608]">
              <span className="h-2 w-2 rounded-full bg-[#0F5278]" />
              Roasting Fresh Tue &amp; Fri
            </div>
          </div>

          {/* Column 2: Hours */}
          <div>
            <h3 className="font-editorial text-xl font-semibold text-[#2B1608]">
              Café Hours
            </h3>
            <div className="mt-3 h-px w-10 bg-[#426680]" />
            <ul className="mt-4 space-y-3 text-sm">
              {CAFE_INFO.hours.map((slot) => (
                <li key={slot.days} className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#426680]" />
                  <div>
                    <p className="font-medium text-[#2B1608]">{slot.days}</p>
                    <p className="tabular-prices text-[#7A5036]">{slot.time}</p>
                  </div>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => onNavigate("booking")}
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold tracking-wide text-[#0F5278] uppercase transition-colors hover:text-[#426680]"
            >
              Book Lounge Seating
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Column 3: Location & Contact */}
          <div>
            <h3 className="font-editorial text-xl font-semibold text-[#2B1608]">
              Location &amp; Contact
            </h3>
            <div className="mt-3 h-px w-10 bg-[#426680]" />
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#426680]" />
                <span className="text-[#2B1608]">
                  {CAFE_INFO.address}
                  <br />
                  <span className="text-[#7A5036]">{CAFE_INFO.cityStateZip}</span>
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#426680]" />
                <a
                  href={`tel:${CAFE_INFO.phone.replace(/[^0-9]/g, "")}`}
                  className="tabular-prices text-[#2B1608] transition-colors hover:text-[#0F5278]"
                >
                  {CAFE_INFO.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#426680]" />
                <a
                  href={`mailto:${CAFE_INFO.email}`}
                  className="text-[#2B1608] transition-colors hover:text-[#0F5278]"
                >
                  {CAFE_INFO.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: NFC / QR Table & Quick-Links */}
          <div>
            <h3 className="font-editorial text-xl font-semibold text-[#2B1608]">
              Table NFC &amp; Dispatch
            </h3>
            <div className="mt-3 h-px w-10 bg-[#426680]" />
            <div className="mt-4 rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#426680] bg-[#FFFFFF] text-[#0F5278]">
                  <QrCode className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#2B1608]">
                    In-Café NFC / QR Access
                  </p>
                  <p className="text-xs text-[#7A5036]">
                    Tap any table coaster for instant menu
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyNfcLink}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#426680] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#0F5278] transition-colors hover:bg-[#0F5278] hover:text-[#FFFFFF]"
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
                  className="rounded-full border border-[#D0D5DA] bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#2B1608] transition-colors hover:border-[#426680] hover:text-[#0F5278]"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Legal, Navigation & Subtle Staff Login Strip */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#D0D5DA] pt-6 text-xs text-[#7A5036] sm:flex-row">
          <p>
            © {new Date().getFullYear()} Doc’s Coffee Roasters LLC. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-5 sm:gap-6">
            <button
              type="button"
              onClick={() => onNavigate("home")}
              className="transition-colors hover:text-[#0F5278]"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate("menu")}
              className="transition-colors hover:text-[#0F5278]"
            >
              Menu &amp; Price List
            </button>
            <button
              type="button"
              onClick={() => onNavigate("products")}
              className="transition-colors hover:text-[#0F5278]"
            >
              Products &amp; Services
            </button>
            <button
              type="button"
              onClick={() => onNavigate("booking")}
              className="transition-colors hover:text-[#0F5278]"
            >
              Reservations
            </button>
            <span aria-hidden="true" className="text-[#D0D5DA]">
              |
            </span>
            <button
              type="button"
              onClick={() => onNavigate("admin")}
              className="inline-flex items-center gap-1 font-medium text-[#426680] transition-colors hover:text-[#0F5278]"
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
import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import { ArrowLeft } from "lucide-react";

const PHASE_LABELS = {
  menu: {
    phase: "Phase 2",
    title: "Editorial Menu & Price List",
    description:
      "Ready to build next: categorized specialty drinks, tasting notes, Ice Sky Blue dietary pills, and interactive Doc’s Navy Blue filter tabs.",
  },
  products: {
    phase: "Phase 3",
    title: "Whole-Bean Roasts & Café Services",
    description:
      "Scheduled for Phase 3: retail single-origin bags, precision brewing hardware, mobile espresso cart catering, and monthly subscriptions.",
  },
  booking: {
    phase: "Phase 4",
    title: "Table & Private Lounge Reservations",
    description:
      "Scheduled for Phase 4: interactive date/time slot selector, seating preferences, client-side validation, and confirmation summary card.",
  },
};

export default function App() {
  const [activePage, setActivePage] = useState("home");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activePage]);

  return (
    <div className="flex min-h-screen flex-col bg-[#E2E4E6] text-[#2B1608]">
      <Navbar activePage={activePage} onNavigate={setActivePage} />

      <main className="flex-1">
        {activePage === "home" ? (
          <HomePage onNavigate={setActivePage} />
        ) : (
          <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
            <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-10 shadow-2xs">
              <span className="inline-block rounded-full bg-[#A8CBE0]/75 px-3.5 py-1 text-xs font-semibold text-[#2B1608]">
                {PHASE_LABELS[activePage]?.phase} Module
              </span>
              <h1 className="font-editorial mt-4 text-3xl font-semibold text-[#2B1608] sm:text-4xl">
                {PHASE_LABELS[activePage]?.title}
              </h1>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#7A5036] sm:text-base">
                {PHASE_LABELS[activePage]?.description}
              </p>
              <button
                type="button"
                onClick={() => setActivePage("home")}
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#0F5278] px-6 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
              >
                <ArrowLeft className="h-4 w-4" />
                Return to Home Page
              </button>
            </div>
          </section>
        )}
      </main>

      <Footer onNavigate={setActivePage} />
    </div>
  );
}
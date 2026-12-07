export const SEATING_ZONES = [
  {
    id: "indoor-lounge",
    name: "Indoor Acoustic Lounge",
    subtitle: "Walnut Banquettes & Armchairs",
    capacityLabel: "1 – 6 Guests",
    maxGuests: 6,
    description:
      "Warm plaster walls, upholstered walnut seating, and soft acoustic baffling—ideal for unhurried conversation or morning reading.",
    tags: ["Quiet Zone", "Table Service", "Accessible"],
  },
  {
    id: "window-bar",
    name: "Sunlit Window Bar",
    subtitle: "Courtyard-Facing Espresso Counter",
    capacityLabel: "1 – 2 Guests",
    maxGuests: 2,
    description:
      "North-facing floor-to-ceiling glass overlooking Mercer Courtyard with individual brass task lamps and discreet under-counter power.",
    tags: ["Natural Light", "Power Outlets", "Solo & Duos"],
  },
  {
    id: "patio",
    name: "Mercer Courtyard Patio",
    subtitle: "Covered Cedar & Stone Terrace",
    capacityLabel: "1 – 6 Guests",
    maxGuests: 6,
    description:
      "Open-air garden tables sheltered beneath a louvered cedar pergola with radiant overhead warmth during crisp mornings.",
    tags: ["Open Air", "Heated & Covered", "Pet-Friendly"],
  },
  {
    id: "private-alcove",
    name: "Private Tasting Alcove",
    subtitle: "Semi-Enclosed Dispensary Table",
    capacityLabel: "4 – 10 Guests",
    maxGuests: 10,
    description:
      "Dedicated communal oak table adjacent to our slow-bar, tailored for team briefings, study groups, or guided pour-over flights.",
    tags: ["4–10 Guests", "Pour-Over Flight Ready", "Semi-Private"],
  },
];

export const PARTY_SIZES = [
  { value: 1, label: "1 Guest" },
  { value: 2, label: "2 Guests" },
  { value: 3, label: "3 Guests" },
  { value: 4, label: "4 Guests" },
  { value: 6, label: "5 – 6 Guests" },
  { value: 8, label: "7 – 10 Guests" },
];

export const TIME_SLOT_GROUPS = [
  {
    period: "Morning Dispensary",
    slots: ["7:30 AM", "8:15 AM", "9:00 AM", "9:45 AM", "10:30 AM", "11:15 AM"],
  },
  {
    period: "Midday Table Service",
    slots: ["12:00 PM", "12:45 PM", "1:30 PM", "2:15 PM"],
  },
  {
    period: "Afternoon Lounge",
    slots: ["3:00 PM", "3:45 PM", "4:30 PM", "5:15 PM"],
  },
];

export const SPECIAL_NOTE_PRESETS = [
  "Guided Single-Origin Pour-Over Flight",
  "Seat Near Power Outlet",
  "Quiet Study / Reading Session",
  "Celebrating a Milestone",
  "Gluten-Free / Allergen Consideration",
];

export const BOOKING_POLICIES = [
  {
    title: "15-Minute Grace Window",
    detail: "We hold reserved tables for 15 minutes past your selected arrival time.",
  },
  {
    title: "Unhurried 90-Minute Seating",
    detail: "Standard reservations include 90 minutes; private alcove bookings receive 2 hours.",
  },
  {
    title: "Walk-In Bar Seating",
    detail: "A portion of our espresso counter remains open daily for spontaneous guests.",
  },
];
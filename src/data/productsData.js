export const GRIND_OPTIONS = [
  { id: "whole-bean", label: "Whole Bean" },
  { id: "pour-over", label: "Pour-Over (V60)" },
  { id: "espresso", label: "Espresso Fine" },
];

export const COFFEE_BAGS = [
  {
    id: "bag-worka-sakaro",
    name: "Ethiopia Worka Sakaro",
    origin: "Gedeb, Yirgacheffe · Ethiopia",
    elevation: "2,150 MASL · Washed Heirloom",
    roastLevel: "Light",
    roastStep: 1,
    weight: "340g / 12 oz",
    price: "22.00",
    tastingNotes: "Jasmine blossom, white peach nectar, Calabrian bergamot, and clean honeyed finish.",
    badge: "Single Origin",
  },
  {
    id: "bag-el-diviso",
    name: "Colombia Finca El Diviso",
    origin: "Huila · Colombia",
    elevation: "1,900 MASL · Thermal Shock Pink Bourbon",
    roastLevel: "Light-Medium",
    roastStep: 2,
    weight: "340g / 12 oz",
    price: "25.00",
    tastingNotes: "Blood orange zest, candied hibiscus, cacao nib, and sparkling cane sugar.",
    badge: "Rare Microlot",
  },
  {
    id: "bag-clinical-house",
    name: "Doc’s Dispensary House Espresso",
    origin: "Huila, Colombia & Cerrado, Brazil",
    elevation: "1,400–1,850 MASL · Washed & Natural",
    roastLevel: "Medium",
    roastStep: 3,
    weight: "340g / 12 oz",
    price: "19.50",
    tastingNotes: "Roasted hazelnut, 72% dark chocolate, browned butter, and velvety crema.",
    badge: "Bar Espresso",
  },
  {
    id: "bag-acatenango",
    name: "Guatemala Acatenango Honey",
    origin: "Chimaltenango · Guatemala",
    elevation: "1,850 MASL · Volcanic Honey Process",
    roastLevel: "Light-Medium",
    roastStep: 2,
    weight: "340g / 12 oz",
    price: "21.00",
    tastingNotes: "Baked Honeycrisp apple, toasted almond nougat, and silky milk chocolate.",
    badge: "Filter Favorite",
  },
];

export const BREWING_GEAR = [
  {
    id: "gear-dripper",
    name: "Doc’s Ceramic Ribbed Pour-Over Dripper",
    category: "Manual Extraction",
    specs: "02 Size · High-Retention Stoneware",
    price: "34.00",
    description:
      "Custom-glazed in Cool Mist and Deep Espresso stoneware with precision 60-degree spiral ribs for an even, channeled-free extraction.",
    badge: "Studio Edition",
  },
  {
    id: "gear-carafe",
    name: "Borosilicate Glass & Walnut Server",
    category: "Serving Vessel",
    specs: "600 ml · Laser-Etched Volume Marks",
    price: "38.00",
    description:
      "Hand-blown laboratory-grade borosilicate carafe featuring subtle stethoscope-wave graduation lines and an oiled American walnut collar.",
    badge: "Best Seller",
  },
  {
    id: "gear-tasting-glass",
    name: "Crested Double-Wall Cortado Glass (Set of 2)",
    category: "Drinkware",
    specs: "5.5 oz · Thermal Insulated",
    price: "28.00",
    description:
      "Lightweight insulated tasting glasses stamped with the Doc’s Coffee emblem in Navy Blue—designed to preserve espresso temperature without condensation.",
    badge: "Café Standard",
  },
  {
    id: "gear-tamper",
    name: "58.5mm Calibrated Constant-Pressure Tamper",
    category: "Espresso Calibration",
    specs: "30 lb Click-Spring · Anodized Navy Handle",
    price: "56.00",
    description:
      "Self-leveling stainless steel base paired with a contoured Doc’s Navy Blue aluminum handle for repeatable puck density every morning.",
    badge: "Barista Grade",
  },
];

export const CAFE_SERVICES = [
  {
    id: "service-catering",
    title: "Private Event Coffee Cart Catering",
    subtitle: "Mobile Specialty Espresso Bar",
    rate: "Starting at $650 · Up to 75 Guests",
    description:
      "Bring the complete Doc’s Coffee dispensary experience to gallery openings, medical conferences, weddings, and private studio gatherings.",
    highlights: [
      "Custom compact dual-boiler espresso cart & silent grinders",
      "Two senior Doc’s baristas serving custom signature drinks",
      "Bespoke printed menus with dairy, oat, and decaf options",
    ],
    ctaLabel: "Inquire for Event Catering",
  },
  {
    id: "service-workshops",
    title: "Barista & Sensory Calibration Workshops",
    subtitle: "Hands-On Roastery Classes",
    rate: "$85 per Guest · 2.5-Hour Session",
    description:
      "Intimate weekend sessions capped at six participants inside our tasting room—demystifying water chemistry, pour-over geometry, and latte art.",
    highlights: [
      "Guided sensory cupping of three seasonal single-origin lots",
      "Hands-on V60 extraction dialing & refractometer TDS testing",
      "Includes a 340g bag of freshly roasted beans to take home",
    ],
    ctaLabel: "Request Workshop Dates",
  },
  {
    id: "service-subscription",
    title: "Monthly Roaster’s Reserve Subscription",
    subtitle: "Freshly Roasted Doorstep Dispatch",
    rate: "$38 / Month · 2 × 340g Bags",
    description:
      "Never run out of peak-rested beans. Receive two rotating microlots roasted to order on Tuesdays and dispatched within 24 hours.",
    highlights: [
      "Tailored to Whole Bean, Pour-Over, or Espresso grind preference",
      "Detailed brew recipe card with water temp and ratio targets",
      "Pause, skip, or switch roast profiles anytime with zero fees",
    ],
    ctaLabel: "Start Subscription Inquiry",
  },
];
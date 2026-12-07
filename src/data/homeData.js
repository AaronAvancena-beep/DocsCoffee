export const CAFE_INFO = {
  name: "Doc’s Coffee",
  tagline: "Specialty Roastery & Café",
  address: "418 Mercer Courtyard, Suite 100",
  cityStateZip: "Portland, OR 97205",
  phone: "(503) 555-0194",
  email: "hello@docscoffee.com",
  hours: [
    { days: "Monday – Friday", time: "7:00 AM – 6:00 PM" },
    { days: "Saturday – Sunday", time: "7:30 AM – 7:00 PM" },
  ],
  nfcSlug: "docscoffee.com/table-menu",
};

export const PHILOSOPHY_PILLARS = [
  {
    id: "calibration",
    number: "01",
    title: "Calibrated Roasting",
    subtitle: "Small-Batch Thermal Precision",
    description:
      "Every microlot is profiled on cast-iron drums with refractometer-verified extraction targets, unlocking clarity and natural sweetness without roast bitterness.",
  },
  {
    id: "hospitality",
    number: "02",
    title: "Restorative Hospitality",
    subtitle: "A Calm, Sunlit Sanctuary",
    description:
      "Founded by a former clinician who traded hospital rounds for a Loring roaster, Doc’s pairs unhurried table service with acoustic warmth and thoughtful detail.",
  },
  {
    id: "provenance",
    number: "03",
    title: "Transparent Provenance",
    subtitle: "Direct-Trade Harvest Lots",
    description:
      "We partner directly with high-altitude family estates in Ethiopia, Colombia, and Guatemala—publishing farm elevation, varietal, and harvest date on every bag.",
  },
];

export const SIGNATURE_DRINKS = [
  {
    id: "clinical-cortado",
    name: "The House Cortado",
    category: "Signature Espresso",
    price: "$4.75",
    notes: "Double ristretto of washed Colombian Huila, velvety micro-foamed milk, subtle dark cacao finish.",
    badges: ["House Signature", "Oat Option"],
    temp: "Hot · 4.5 oz",
  },
  {
    id: "bergamot-tonic",
    name: "Bergamot & Espresso Tonic",
    category: "Cold Brews & Botanicals",
    price: "$6.25",
    notes: "Chilled Ethiopian Yirgacheffe espresso layered over artisanal cinchona tonic and cold-pressed Calabrian bergamot.",
    badges: ["Vegan", "GF", "Botanical"],
    temp: "Iced · 10 oz",
  },
  {
    id: "cardamom-draft",
    name: "Smoked Cardamom Draft Latte",
    category: "Signature Espresso",
    price: "$6.00",
    notes: "18-hour cold-steeped single origin infused with green cardamom pods, raw wildflower honey, and silky oat milk.",
    badges: ["Oat Milk", "GF"],
    temp: "Chilled · 12 oz",
  },
  {
    id: "hinoki-pourover",
    name: "Kyoto-Style Hinoki Pour-Over",
    category: "Hand-Poured Single Origins",
    price: "$6.75",
    notes: "Hand-brewed at 93°C through ceramic V60; delicate aromatics of white peach, jasmine blossom, and toasted almond.",
    badges: ["Single Origin", "Vegan", "GF"],
    temp: "Hot · 10 oz",
  },
];

export const PRESS_HIGHLIGHTS = [
  {
    publication: "Roastery Journal",
    quote: "“An exercise in quiet restraint—where diagnostic precision meets the warmest hospitality in town.”",
  },
  {
    publication: "Kinfolk Table",
    quote: "“The House Cortado alone warrants a morning detour; crisp, balanced, and memorably silky.”",
  },
  {
    publication: "Specialty Brew Quarterly",
    quote: "“Doc’s Coffee elevates neighborhood café culture into an unhurried, editorial experience.”",
  },
];

export const TESTIMONIALS = [
  {
    id: "t1",
    quote:
      "Walking into Doc’s feels like exhaling after a long shift. The baristas dial in every pour-over like an art form, and the window bar is my favorite place to read.",
    author: "Dr. Elena Vance",
    role: "Regular Guest · Internal Medicine",
  },
  {
    id: "t2",
    quote:
      "Their Ethiopian single origin has the cleanest bergamot finish I have tasted outside Tokyo. Even their oat milk cortado holds crisp latte art down to the final sip.",
    author: "Marcus Thorne",
    role: "Architectural Designer",
  },
  {
    id: "t3",
    quote:
      "Refined without ever feeling pretentious. The staff remembers your grind preference, explains harvest notes warmly, and serves pastries still warm from the deck oven.",
    author: "Claire Lindqvist",
    role: "Food & Beverage Editor",
  },
];
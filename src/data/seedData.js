export const SAMPLE_INVENTORY = [
  {
    name: "Espresso Beans",
    unit: "g",
    current_stock: 2500,
    low_stock_threshold: 500,
  },
  {
    name: "Single-Origin Filter Beans",
    unit: "g",
    current_stock: 1400,
    low_stock_threshold: 350,
  },
  {
    name: "Whole Milk",
    unit: "ml",
    current_stock: 6000,
    low_stock_threshold: 1500,
  },
  {
    name: "Barista Oat Milk",
    unit: "ml",
    current_stock: 4000,
    low_stock_threshold: 1000,
  },
  {
    name: "Vanilla Bean Syrup",
    unit: "ml",
    current_stock: 750,
    low_stock_threshold: 200,
  },
  {
    name: "Wildflower Honey",
    unit: "ml",
    current_stock: 600,
    low_stock_threshold: 150,
  },
  {
    name: "Uji Ceremonial Matcha",
    unit: "g",
    current_stock: 240,
    low_stock_threshold: 60,
  },
  {
    name: "Artisanal Cinchona Tonic",
    unit: "ml",
    current_stock: 2400,
    low_stock_threshold: 600,
  },
  {
    name: "Butter Croissant",
    unit: "pcs",
    current_stock: 18,
    low_stock_threshold: 6,
  },
  {
    name: "Cardamom Morning Knot",
    unit: "pcs",
    current_stock: 14,
    low_stock_threshold: 5,
  },
];

export const SAMPLE_MENU_WITH_RECIPES = [
  {
    name: "The House Cortado",
    category: "Signature Espresso",
    description:
      "Equal parts double ristretto of washed Colombian Huila and velvety micro-foamed milk; balanced notes of roasted hazelnut and dark cacao.",
    price: 4.75,
    tags: ["Signature", "GF", "Oat Option"],
    is_available: true,
    is_featured: true,
    recipe: [
      { ingredientName: "Espresso Beans", quantity_required: 18 },
      { ingredientName: "Whole Milk", quantity_required: 110 },
    ],
  },
  {
    name: "Clinical Velvet Flat White",
    category: "Signature Espresso",
    description:
      "Silky micro-textured milk poured over a ristretto double shot, highlighting caramel sweetness, toasted almond, and plum.",
    price: 5.25,
    tags: ["GF", "Oat Option"],
    is_available: true,
    is_featured: false,
    recipe: [
      { ingredientName: "Espresso Beans", quantity_required: 18 },
      { ingredientName: "Whole Milk", quantity_required: 160 },
    ],
  },
  {
    name: "Vanilla Bean Oat Latte",
    category: "Signature Espresso",
    description:
      "Double ristretto pulled over house Madagascar vanilla bean syrup and steamed barista-grade oat milk.",
    price: 5.75,
    tags: ["V", "GF", "Oat Option"],
    is_available: true,
    is_featured: true,
    recipe: [
      { ingredientName: "Espresso Beans", quantity_required: 18 },
      { ingredientName: "Barista Oat Milk", quantity_required: 220 },
      { ingredientName: "Vanilla Bean Syrup", quantity_required: 15 },
    ],
  },
  {
    name: "Ethiopia Worka Sakaro — V60 Pour-Over",
    category: "Hand-Poured Single Origins",
    description:
      "Washed Gedeb heirloom varietal brewed at 93°C; crystalline jasmine blossom aromatics, white peach nectar, and Calabrian bergamot.",
    price: 6.75,
    tags: ["V", "GF", "Single Origin"],
    is_available: true,
    is_featured: true,
    recipe: [
      { ingredientName: "Single-Origin Filter Beans", quantity_required: 20 },
    ],
  },
  {
    name: "Bergamot & Espresso Tonic",
    category: "Cold Brews & Botanicals",
    description:
      "Chilled single-origin double espresso floated over small-batch cinchona bark tonic and wildflower honey citrus reduction.",
    price: 6.25,
    tags: ["V", "GF", "Signature"],
    is_available: true,
    is_featured: true,
    recipe: [
      { ingredientName: "Espresso Beans", quantity_required: 18 },
      { ingredientName: "Artisanal Cinchona Tonic", quantity_required: 180 },
      { ingredientName: "Wildflower Honey", quantity_required: 10 },
    ],
  },
  {
    name: "Uji Ceremonial Matcha Cloud",
    category: "Cold Brews & Botanicals",
    description:
      "First-harvest stone-milled Uji matcha whisked to order over chilled barista oat milk with a touch of vanilla bean syrup.",
    price: 6.50,
    tags: ["V", "GF", "Oat Option"],
    is_available: true,
    is_featured: false,
    recipe: [
      { ingredientName: "Uji Ceremonial Matcha", quantity_required: 4 },
      { ingredientName: "Barista Oat Milk", quantity_required: 220 },
      { ingredientName: "Vanilla Bean Syrup", quantity_required: 10 },
    ],
  },
  {
    name: "Cultured Butter Croissant",
    category: "Artisanal Pastries & Brunch",
    description:
      "27-layer laminated sourdough pastry baked at 5:00 AM with Normandy-style cultured butter for a crisp honeycomb crumb.",
    price: 4.50,
    tags: ["House Baked"],
    is_available: true,
    is_featured: false,
    recipe: [
      { ingredientName: "Butter Croissant", quantity_required: 1 },
    ],
  },
  {
    name: "Brown Butter & Cardamom Morning Knot",
    category: "Artisanal Pastries & Brunch",
    description:
      "Braided brioche morning bun brushed with wildflower honey glaze and freshly ground green cardamom.",
    price: 4.75,
    tags: ["House Favorite"],
    is_available: true,
    is_featured: false,
    recipe: [
      { ingredientName: "Cardamom Morning Knot", quantity_required: 1 },
      { ingredientName: "Wildflower Honey", quantity_required: 5 },
    ],
  },
];

export const SAMPLE_PRODUCTS = [
  {
    name: "Ethiopia Worka Sakaro",
    category: "Whole-Bean Roast",
    origin: "Gedeb, Yirgacheffe · Ethiopia",
    roast_level: "Light",
    weight: "340g / 12 oz",
    price: 22.0,
    description:
      "Jasmine blossom, white peach nectar, Calabrian bergamot, and a clean honeyed finish.",
    in_stock: true,
  },
  {
    name: "Doc’s Dispensary House Espresso",
    category: "Whole-Bean Roast",
    origin: "Huila, Colombia & Cerrado, Brazil",
    roast_level: "Medium",
    weight: "340g / 12 oz",
    price: 19.5,
    description:
      "Roasted hazelnut, 72% dark chocolate, browned butter, and velvety crema.",
    in_stock: true,
  },
  {
    name: "Doc’s Ceramic Ribbed Pour-Over Dripper",
    category: "Brewing Gear",
    origin: "Studio Stoneware · 02 Size",
    roast_level: "Accessory",
    weight: "420g",
    price: 34.0,
    description:
      "Custom-glazed stoneware dripper with precision 60-degree spiral ribs for even extraction.",
    in_stock: true,
  },
  {
    name: "Crested Double-Wall Cortado Glass (Set of 2)",
    category: "Brewing Gear",
    origin: "Borosilicate Thermal Glass",
    roast_level: "Drinkware",
    weight: "5.5 oz each",
    price: 28.0,
    description:
      "Insulated tasting glasses stamped with the Doc’s Coffee emblem in Navy Blue.",
    in_stock: true,
  },
];

export const SAMPLE_SERVICES = [
  {
    title: "Private Event Coffee Cart Catering",
    subtitle: "Mobile Specialty Espresso Bar",
    description:
      "Bring the complete Doc’s Coffee dispensary experience to gallery openings, medical conferences, weddings, and private studio gatherings.",
    price_label: "Starting at $650 · Up to 75 Guests",
    highlights: [
      "Custom compact dual-boiler espresso cart & silent grinders",
      "Two senior Doc’s baristas serving custom signature drinks",
      "Bespoke printed menus with dairy, oat, and decaf options",
    ],
    active: true,
  },
  {
    title: "Barista & Sensory Calibration Workshops",
    subtitle: "Hands-On Roastery Classes",
    description:
      "Intimate weekend sessions capped at six participants inside our tasting room—demystifying water chemistry, pour-over geometry, and latte art.",
    price_label: "$85 per Guest · 2.5-Hour Session",
    highlights: [
      "Guided sensory cupping of three seasonal single-origin lots",
      "Hands-on V60 extraction dialing & refractometer TDS testing",
      "Includes a 340g bag of freshly roasted beans to take home",
    ],
    active: true,
  },
  {
    title: "Monthly Roaster’s Reserve Subscription",
    subtitle: "Freshly Roasted Doorstep Dispatch",
    description:
      "Receive two rotating microlots roasted to order on Tuesdays and dispatched within 24 hours with calibrated brew recipe cards.",
    price_label: "$38 / Month · 2 × 340g Bags",
    highlights: [
      "Tailored to Whole Bean, Pour-Over, or Espresso grind preference",
      "Detailed brew recipe card with water temp and ratio targets",
      "Pause, skip, or switch roast profiles anytime with zero fees",
    ],
    active: true,
  },
];
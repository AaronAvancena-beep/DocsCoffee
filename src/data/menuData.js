export const MENU_CATEGORIES = [
  {
    id: "signature-espresso",
    title: "Signature Espresso",
    subtitle: "Pulled on calibrated dual-boiler machines at 9 bars with precision-mineralized water",
    serviceNote: "Hot or Over Ice · Double Ristretto Standard",
    items: [
      {
        id: "esp-1",
        name: "The House Cortado",
        price: "4.75",
        serving: "4.5 oz",
        notes:
          "Equal parts double ristretto of washed Colombian Huila and velvety micro-foamed milk; balanced notes of roasted hazelnut and dark cacao.",
        tags: ["Signature", "Oat Option", "GF"],
        dietary: ["oat", "gf"],
      },
      {
        id: "esp-2",
        name: "Clinical Velvet Flat White",
        price: "5.25",
        serving: "6 oz",
        notes:
          "Silky micro-textured milk poured over a ristretto double shot, highlighting caramel sweetness, toasted almond, and plum.",
        tags: ["Oat Option", "GF"],
        dietary: ["oat", "gf"],
      },
      {
        id: "esp-3",
        name: "Smoked Cardamom Draft Latte",
        price: "6.00",
        serving: "12 oz",
        notes:
          "Chilled house espresso infused with crushed green cardamom pods, raw wildflower honey, and barista-grade oat milk.",
        tags: ["V", "GF", "Oat Option"],
        dietary: ["v", "gf", "oat"],
      },
      {
        id: "esp-4",
        name: "Orange Blossom & Honey Cappuccino",
        price: "5.75",
        serving: "8 oz",
        notes:
          "Dense, glossy foam dusted with dehydrated Valencia orange zest over wildflower honey-kissed single-origin espresso.",
        tags: ["Oat Option", "GF"],
        dietary: ["oat", "gf"],
      },
      {
        id: "esp-5",
        name: "Single-Origin Espresso & Sparkling Mineral Water",
        price: "4.00",
        serving: "2 oz + 4 oz",
        notes:
          "Rotating microlot double shot served alongside chilled reverse-osmosis sparkling water to cleanse the palate.",
        tags: ["V", "GF"],
        dietary: ["v", "gf"],
      },
      {
        id: "esp-6",
        name: "Dark Cacao & Sea Salt Mocha",
        price: "6.25",
        serving: "10 oz",
        notes:
          "72% single-estate Ecuadorian dark chocolate ganache melted into hot espresso with steamed milk and flaky Maldon salt.",
        tags: ["Oat Option", "GF"],
        dietary: ["oat", "gf"],
      },
    ],
  },
  {
    id: "single-origins",
    title: "Hand-Poured Single Origins",
    subtitle: "Brewed to order at 93°C through ceramic V60 or Kalita Wave for peak aromatic clarity",
    serviceNote: "10 oz Carafe · Brew Time 3:15",
    items: [
      {
        id: "po-1",
        name: "Ethiopia Worka Sakaro — Washed",
        price: "6.75",
        serving: "Gedeb · 2,150 MASL",
        notes:
          "Heirloom varietal exhibiting crystalline jasmine blossom aromatics, white peach nectar, and crisp Calabrian bergamot.",
        tags: ["V", "GF"],
        dietary: ["v", "gf"],
      },
      {
        id: "po-2",
        name: "Colombia Finca El Diviso — Thermal Shock",
        price: "7.50",
        serving: "Huila · 1,900 MASL",
        notes:
          "Pink Bourbon varietal with vibrant blood orange acidity, candied hibiscus, and a lingering cane-sugar finish.",
        tags: ["V", "GF", "Rare Lot"],
        dietary: ["v", "gf"],
      },
      {
        id: "po-3",
        name: "Guatemala Acatenango — Honey Process",
        price: "6.50",
        serving: "Chimaltenango · 1,850 MASL",
        notes:
          "Volcanic soil Caturra offering comforting notes of baked Honeycrisp apple, nougat, and silky milk chocolate.",
        tags: ["V", "GF"],
        dietary: ["v", "gf"],
      },
      {
        id: "po-4",
        name: "Kenya Nyeri Peaberry — Double Washed",
        price: "7.00",
        serving: "Nyeri · 1,950 MASL",
        notes:
          "SL28 & SL34 selection with sparkling red currant brightness, ruby grapefruit zest, and a clean syrupy body.",
        tags: ["V", "GF"],
        dietary: ["v", "gf"],
      },
      {
        id: "po-5",
        name: "Colombia Popayán — Swiss Water Decaf",
        price: "6.25",
        serving: "Cauca · 1,750 MASL",
        notes:
          "Chemical-free decaffeinated microlot preserving rich brown butter, toasted pecan, and gentle panela sweetness.",
        tags: ["V", "GF", "99.9% Caffeine-Free"],
        dietary: ["v", "gf"],
      },
    ],
  },
  {
    id: "cold-brews",
    title: "Cold Brews & Botanicals",
    subtitle: "Slow-steeped extractions and ceremonial-grade botanical infusions served over crystal ice",
    serviceNote: "12 oz Glassware · Zero Refined Syrups",
    items: [
      {
        id: "cb-1",
        name: "Bergamot & Espresso Tonic",
        price: "6.25",
        serving: "10 oz",
        notes:
          "Chilled Ethiopian Yirgacheffe double espresso floated over small-batch cinchona bark tonic and cold-pressed bergamot.",
        tags: ["V", "GF", "Signature"],
        dietary: ["v", "gf"],
      },
      {
        id: "cb-2",
        name: "18-Hour Kyoto Slow-Drip Reserve",
        price: "5.75",
        serving: "10 oz",
        notes:
          "Extracted drop-by-drop through glass towers at one drop per second; liqueur-like texture with dark cherry and cocoa nib.",
        tags: ["V", "GF"],
        dietary: ["v", "gf"],
      },
      {
        id: "cb-3",
        name: "Uji Ceremonial Matcha Cloud",
        price: "6.50",
        serving: "12 oz",
        notes:
          "First-harvest stone-milled Uji matcha whisked to order over chilled oat milk with a hint of Madagascar vanilla bean.",
        tags: ["V", "GF", "Oat Option"],
        dietary: ["v", "gf", "oat"],
      },
      {
        id: "cb-4",
        name: "Cascara & Rosemary Sparkling Infusion",
        price: "5.50",
        serving: "12 oz",
        notes:
          "Sun-dried coffee cherry tea steeped with garden rosemary, Tart Montmorency cherry, and crisp sparkling spring water.",
        tags: ["V", "GF", "Low Caffeine"],
        dietary: ["v", "gf"],
      },
      {
        id: "cb-5",
        name: "Hojicha & Black Sesame Cold Whisk",
        price: "6.25",
        serving: "12 oz",
        notes:
          "Roasted Kyoto green tea whisked with stone-ground toasted black sesame paste and lightly sweetened barista oat milk.",
        tags: ["V", "GF", "Oat Option"],
        dietary: ["v", "gf", "oat"],
      },
    ],
  },
  {
    id: "pastries-brunch",
    title: "Artisanal Pastries & Brunch",
    subtitle: "Baked each morning at 5:00 AM using cultured Normandy-style butter and organic stone-milled flour",
    serviceNote: "Served All Day Until Sold Out",
    items: [
      {
        id: "pb-1",
        name: "Brown Butter & Cardamom Morning Knot",
        price: "4.75",
        serving: "Warm from Deck Oven",
        notes:
          "Laminated sourdough brioche braided with freshly ground green cardamom, browned cultured butter, and pearl sugar.",
        tags: ["House Favorite"],
        dietary: [],
      },
      {
        id: "pb-2",
        name: "Almond Frangipane & Espresso Croissant",
        price: "5.50",
        serving: "Twice-Baked",
        notes:
          "27-layer croissant soaked in house espresso syrup, filled with roasted Marcona almond cream and toasted flakes.",
        tags: ["Vegetarian"],
        dietary: [],
      },
      {
        id: "pb-3",
        name: "Whipped Ricotta & Fig Country Tartine",
        price: "11.50",
        serving: "2 Thick Slices",
        notes:
          "Charred country levain topped with lemon-thyme whipped ricotta, black mission figs, toasted pistachios, and wildflower honey.",
        tags: ["GF Bread Option"],
        dietary: ["gf"],
      },
      {
        id: "pb-4",
        name: "Avocado, Soft-Boiled Egg & Dukkah Toast",
        price: "12.50",
        serving: "Farm Egg · 6.5 Min",
        notes:
          "Smashed Hass avocado on seeded sourdough with a jammy pasture-raised egg, hazelnut-cumin dukkah, and pickled shallots.",
        tags: ["GF Bread Option"],
        dietary: ["gf"],
      },
      {
        id: "pb-5",
        name: "Buckwheat, Pistachio & Olive Oil Financier",
        price: "4.50",
        serving: "100% Gluten-Free",
        notes:
          "Tender, crisp-edged almond and roasted buckwheat cake baked with cold-pressed arbequina olive oil and Sicilian pistachio.",
        tags: ["GF", "Dairy-Free"],
        dietary: ["gf"],
      },
      {
        id: "pb-6",
        name: "Chia, Coconut & Alphonso Mango Parfait",
        price: "8.50",
        serving: "Chilled Jar",
        notes:
          "Organic chia seeds soaked in vanilla coconut milk, layered with saffron-infused mango compote and toasted coconut chips.",
        tags: ["V", "GF"],
        dietary: ["v", "gf"],
      },
    ],
  },
];

export const DIETARY_FILTERS = [
  { id: "all", label: "All Offerings" },
  { id: "v", label: "V · Vegan" },
  { id: "gf", label: "GF · Gluten-Free" },
  { id: "oat", label: "Oat Option" },
];

export const DISPENSARY_ADDONS = [
  { name: "Barista Oat or Macadamia Milk", price: "+$0.75" },
  { name: "Extra Single-Origin Ristretto Pull", price: "+$1.50" },
  { name: "House Wildflower Honey or Vanilla Bean", price: "+$0.65" },
  { name: "Swiss Water Decaf Substitution", price: "Complimentary" },
];
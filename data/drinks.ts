/**
 * All copy and per-drink design data for SIX & CO.
 *
 * COPY RULE: only copy from the brief lives here. Any field still `null`
 * (or an empty `chips` array) has no approved copy yet; the page shows a
 * dashed "copy needed" placeholder for it until you fill it in.
 *
 * Order matters: it is the order of the slides.
 */

export type FloatSpec = {
  /** Number in the filename: float-<slug>-<n>.png */
  n: number;
  /** Centre position relative to the cup box, in % (can sit outside 0-100). */
  x: number;
  y: number;
  /** Width as % of the cup box. */
  size: number;
  /** Parallax factor against the drag offset (0.15 - 0.35). */
  depth: number;
  /** Resting rotation in degrees. */
  rotate: number;
  /** Idle drift loop length in seconds. */
  drift: number;
  /** Render in front of the cup instead of behind it. */
  front?: boolean;
};

export type Theme = {
  /** Background gradient: top-left to bottom-right. */
  bgFrom: string;
  bgTo: string;
  /** Soft glow behind the cup. */
  glow: string;
  /** Main text tint. */
  text: string;
  /** Secondary text tint. */
  muted: string;
  /** Buttons, active thumbnail ring, chip borders. */
  accent: string;
  /** Text colour on top of the accent. */
  onAccent: string;
};

export type Drink = {
  slug: string;
  name: string;
  /** One line. */
  tagline: string;
  /** Two to three lines. */
  description: string;
  /** Up to three spec chips, e.g. "Double shot", "Oat milk option", "220 ml". */
  chips: string[];
  /** Display price, e.g. "£3.40". */
  price: string | null;
  roast: string | null;
  serve: string | null;
  theme: Theme;
  floats: FloatSpec[];
};

export const drinks: Drink[] = [
  {
    slug: "americano",
    name: "Americano",
    tagline: "Dark cocoa, toasted almond.",
    description: "Near-black coffee, thin crema ring.",
    chips: ["Double shot", "300 ml", "Hot or iced"],
    price: "EGP 75",
    roast: "Medium-dark",
    serve: "Hot, 300 ml cup",
    theme: {
      bgFrom: "#2a211b",
      bgTo: "#0c0a09",
      glow: "rgba(200, 155, 109, 0.22)",
      text: "#f3e9dd",
      muted: "#b9a690",
      accent: "#c89b6d",
      onAccent: "#1a1410",
    },
    floats: [
      { n: 1, x: 6, y: 20, size: 22, depth: 0.3, rotate: -18, drift: 9 },
      { n: 2, x: 104, y: 64, size: 30, depth: 0.2, rotate: 10, drift: 11 },
      { n: 3, x: 66, y: 4, size: 24, depth: 0.15, rotate: 0, drift: 13 },
    ],
  },
  {
    slug: "spanish-latte",
    name: "Spanish Latte",
    tagline: "Sweet, silky.",
    description: "Caramel and cream, condensed-milk ribbons.",
    chips: ["Condensed milk", "Double shot", "350 ml"],
    price: "EGP 95",
    roast: "Medium",
    serve: "Hot or iced",
    theme: {
      bgFrom: "#f4e4cb",
      bgTo: "#d39d62",
      glow: "rgba(255, 246, 230, 0.55)",
      text: "#3a210e",
      muted: "#6f4a2c",
      accent: "#8a4b1f",
      onAccent: "#fbf1e2",
    },
    floats: [
      { n: 1, x: 4, y: 64, size: 30, depth: 0.25, rotate: -8, drift: 12 },
      { n: 2, x: 102, y: 18, size: 28, depth: 0.35, rotate: 14, drift: 10, front: true },
      { n: 3, x: 92, y: 82, size: 22, depth: 0.18, rotate: 22, drift: 8 },
    ],
  },
  {
    slug: "mocha",
    name: "Mocha",
    tagline: "Cocoa, espresso.",
    description: "Deep chocolate, cocoa dust.",
    chips: ["Dark chocolate", "Double shot", "350 ml"],
    price: "EGP 105",
    roast: "Dark",
    serve: "Hot, cocoa dusted",
    theme: {
      bgFrom: "#4a2618",
      bgTo: "#1a0c07",
      glow: "rgba(224, 150, 105, 0.24)",
      text: "#f7e6d6",
      muted: "#c9a58b",
      accent: "#e0a27a",
      onAccent: "#2a130a",
    },
    floats: [
      { n: 1, x: 104, y: 30, size: 28, depth: 0.32, rotate: 24, drift: 9, front: true },
      { n: 2, x: -6, y: 70, size: 30, depth: 0.2, rotate: 0, drift: 12 },
      { n: 3, x: 8, y: 6, size: 22, depth: 0.15, rotate: -30, drift: 14 },
    ],
  },
  {
    slug: "cappuccino",
    name: "Cappuccino",
    tagline: "Airy, spiced.",
    description: "Warm beige foam, cinnamon sticks.",
    chips: ["Single shot", "Cinnamon", "200 ml"],
    price: "EGP 90",
    roast: "Medium",
    serve: "Hot, thick foam",
    theme: {
      bgFrom: "#f2e7d8",
      bgTo: "#c9a985",
      glow: "rgba(255, 250, 242, 0.6)",
      text: "#36241a",
      muted: "#6e5240",
      accent: "#a0522d",
      onAccent: "#fff6ec",
    },
    floats: [
      { n: 1, x: 6, y: 56, size: 28, depth: 0.28, rotate: -32, drift: 11, front: true },
      { n: 2, x: 96, y: 12, size: 22, depth: 0.18, rotate: 0, drift: 9 },
      { n: 3, x: 106, y: 74, size: 26, depth: 0.22, rotate: 0, drift: 13 },
    ],
  },
  {
    slug: "mocatto",
    name: "Mocatto",
    tagline: "Cold, nutty.",
    description: "Espresso with hazelnut and ice.",
    chips: ["Hazelnut", "Double shot", "Over ice"],
    price: "EGP 100",
    roast: "Medium-dark",
    serve: "Iced, 400 ml",
    theme: {
      bgFrom: "#e4ebee",
      bgTo: "#94abb2",
      glow: "rgba(255, 255, 255, 0.55)",
      text: "#1d2a2f",
      muted: "#4a5d63",
      accent: "#8b5a2b",
      onAccent: "#fbf4ec",
    },
    floats: [
      { n: 1, x: -4, y: 18, size: 26, depth: 0.3, rotate: 12, drift: 10, front: true },
      { n: 2, x: 104, y: 46, size: 24, depth: 0.22, rotate: -16, drift: 12 },
      { n: 3, x: 8, y: 80, size: 32, depth: 0.16, rotate: 0, drift: 14 },
    ],
  },
  {
    slug: "espresso",
    name: "Espresso",
    tagline: "Intense, short.",
    description: "Darkest, single crema.",
    chips: ["Single shot", "30 ml", "Single origin"],
    price: "EGP 55",
    roast: "Dark",
    serve: "Hot, served short",
    theme: {
      bgFrom: "#17100c",
      bgTo: "#020101",
      glow: "rgba(217, 154, 78, 0.2)",
      text: "#efe4d6",
      muted: "#a8927b",
      accent: "#d99a4e",
      onAccent: "#140c06",
    },
    floats: [
      { n: 1, x: 100, y: 26, size: 22, depth: 0.3, rotate: 30, drift: 9 },
      { n: 2, x: -4, y: 62, size: 22, depth: 0.2, rotate: 0, drift: 11, front: true },
      { n: 3, x: 50, y: 2, size: 24, depth: 0.15, rotate: 0, drift: 13 },
    ],
  },
];

export const cupSrc = (slug: string) => `/generated/cup-${slug}.png`;
export const floatSrc = (slug: string, n: number) =>
  `/generated/float-${slug}-${n}.png`;

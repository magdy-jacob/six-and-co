# SIX & CO

Six coffees, one per screen. Drag or swipe left and right (or use a horizontal
trackpad swipe, the arrow keys, or the thumbnail rail) to bring the next cup in.

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Framer Motion.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

## Where things live

| Path | What it is |
| --- | --- |
| `data/drinks.ts` | All copy, prices, colour worlds and floating-element positions |
| `public/generated/` | Cup and floating-element PNGs (transparent backgrounds) |
| `components/Carousel.tsx` | Drag / wheel / key handling, colour world, text columns, rail |
| `components/Slide.tsx` | One cup with its floating elements and drag transforms |
| `components/AssetImage.tsx` | `next/image`, or a grey placeholder when a file is missing |
| `app/globals.css` | Layout tokens (`--cup`, `--cup-top`), colour-world transitions, idle drift |

## Swapping a cup image

Images are looked up by filename, so swapping one is a file replace:

1. Export the new render as a square PNG with a transparent background
   (2048 × 2048 for cups, 1024 × 1024 for floating elements). Keep the cup
   inside the central 70% of the square so it also reads on mobile.
2. Save it into `public/generated/` with the exact name:
   - cups: `cup-<slug>.png`, e.g. `cup-spanish-latte.png`
   - floating elements: `float-<slug>-<n>.png`, e.g. `float-mocha-2.png`
3. Restart `npm run dev` (or rebuild). The page checks which files exist at
   build time; a missing file shows a grey placeholder whose alt text names the
   file it expects.

Slugs: `americano`, `spanish-latte`, `mocha`, `cappuccino`, `mocatto`, `espresso`.

If a new image has a different size, change the `size` passed to `AssetImage`
(2048 for cups in `Slide.tsx` and the rail in `Carousel.tsx`, 1024 for floats)
so `width`/`height` stay correct and nothing shifts on load.

## Editing copy in `data/drinks.ts`

Each entry in the `drinks` array is one slide, in display order:

```ts
{
  slug: "americano",                 // must match the image filenames
  name: "Americano",                 // large display name
  tagline: "Dark cocoa, toasted almond.",   // one line
  description: "Near-black coffee, thin crema ring.", // 2-3 lines
  chips: ["Double shot", "220 ml"],  // up to three spec chips
  price: "...",                      // right column, price row
  roast: "...",                      // right column, Roast row
  serve: "...",                      // right column, Serve row
  theme: { ... },                    // colour world
  floats: [ ... ],                   // floating elements
}
```

- Any copy field left as `null` (or `chips: []`) renders a dashed
  **copy needed** placeholder, so missing copy is easy to spot. Fill it in and
  the placeholder disappears.
- `theme` sets the colour world: background gradient (`bgFrom` → `bgTo`), the
  glow behind the cup, text and muted tints, the accent (button, chips, active
  thumbnail) and `onAccent` (button text). They cross-fade over 600ms.
- `floats` places each floating element relative to the cup box, in percent:
  `x`/`y` is its centre, `size` its width, `depth` its parallax against the drag
  (0.15–0.35), `rotate` its resting angle, `drift` its idle loop in seconds, and
  `front: true` draws it in front of the cup.
- Reordering the array reorders the slides. Slide 1 is the one preloaded.

## Behaviour notes

- Drag threshold is 15% of the viewport width, or a flick faster than
  450 px/s (`DRAG_THRESHOLD`, `FLICK_VELOCITY` in `Carousel.tsx`). The release
  speed is passed to the snap spring, so flicks carry inertia.
- Only the active slide and its neighbours are mounted.
- `prefers-reduced-motion`: no idle drift, instant colour swap, no cup scaling.

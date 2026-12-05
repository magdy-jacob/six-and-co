"use client";

import type { CSSProperties, RefObject } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import AssetImage from "@/components/AssetImage";
import { cupSrc, floatSrc, type Drink, type FloatSpec } from "@/data/drinks";

type Props = {
  drink: Drink;
  /** Index of the drink in the list. */
  index: number;
  /** Track position the slide sits at (equals `index`, except during a long jump). */
  position: number;
  /** Continuous track position, in slides. 0 = first cup centred. */
  progress: MotionValue<number>;
  /** Index of the cup that is leaving: it shrinks, the others grow in. */
  outgoingRef: RefObject<number>;
  reduceRef: RefObject<boolean>;
  present: Set<string>;
  isActive: boolean;
  preload: boolean;
};

export default function Slide({
  drink,
  index,
  position,
  progress,
  outgoingRef,
  reduceRef,
  present,
  isActive,
  preload,
}: Props) {
  // Signed distance from the centre, in slides (0 = centred, ±1 = off screen).
  const d = useTransform(progress, (p) => position - p);
  const x = useTransform(d, (v) => `${v * 100}%`);
  const scale = useTransform(d, (v) => {
    if (reduceRef.current) return 1;
    const a = Math.min(Math.abs(v), 1);
    return index === outgoingRef.current ? 1 - 0.06 * a : 1 + 0.06 * a;
  });
  const opacity = useTransform(d, (v) => {
    const a = Math.min(Math.abs(v), 1);
    return index === outgoingRef.current ? 1 - 0.8 * a : 1 - 0.6 * a;
  });

  const behind = drink.floats.filter((f) => !f.front);
  const front = drink.floats.filter((f) => f.front);
  const src = cupSrc(drink.slug);

  return (
    <motion.div
      className="absolute inset-0 will-change-transform"
      style={{ x }}
      aria-hidden={!isActive}
    >
      <motion.div
        className="absolute top-[var(--cup-top)] left-[calc(50%-var(--cup)/2)] h-[var(--cup)] w-[var(--cup)]"
        style={{ scale, opacity }}
      >
        {/* drop shadow under the cup */}
        <div className="absolute top-[79%] right-[25%] left-[25%] h-[9%] rounded-[50%] bg-black/45 blur-[18px]" />
        {behind.map((f) => (
          <Float key={f.n} f={f} d={d} slug={drink.slug} present={present} />
        ))}
        <AssetImage
          kind="cup"
          src={src}
          present={present.has(src)}
          alt={drink.name}
          size={2048}
          sizes="(min-width: 1024px) min(62vh, 40vw), min(44vh, 92vw)"
          className="relative h-full w-full object-contain"
          preload={preload}
        />
        {front.map((f) => (
          <Float key={f.n} f={f} d={d} slug={drink.slug} present={present} />
        ))}
      </motion.div>
    </motion.div>
  );
}

function Float({
  f,
  d,
  slug,
  present,
}: {
  f: FloatSpec;
  d: MotionValue<number>;
  slug: string;
  present: Set<string>;
}) {
  // Parallax: drifts further than the cup by `depth` of the drag offset.
  const x = useTransform(d, (v) => `${v * f.depth * 100}vw`);
  const src = floatSrc(slug, f.n);
  return (
    <motion.div
      className="absolute"
      style={{
        left: `${f.x - f.size / 2}%`,
        top: `${f.y - f.size / 2}%`,
        width: `${f.size}%`,
        x,
      }}
    >
      <div
        className="drift"
        style={{ "--r": `${f.rotate}deg`, "--d": `${f.drift}s` } as CSSProperties}
      >
        <AssetImage
          kind="float"
          src={src}
          present={present.has(src)}
          alt=""
          size={1024}
          sizes="(min-width: 1024px) 22vh, 16vh"
          className="h-auto w-full"
        />
      </div>
    </motion.div>
  );
}

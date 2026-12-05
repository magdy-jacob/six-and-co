"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type AnimationPlaybackControls,
} from "framer-motion";
import AssetImage from "@/components/AssetImage";
import Slide from "@/components/Slide";
import Link from "next/link";
import OrderModal from "@/components/OrderModal";
import CafeBackdrop from "@/components/CafeBackdrop";
import { cupSrc, type Drink } from "@/data/drinks";

type Props = { drinks: Drink[]; present: string[] };

/** Fraction of the viewport width a drag must travel to change slide. */
const DRAG_THRESHOLD = 0.15;
/** Release speed (px/s) that counts as a flick. */
const FLICK_VELOCITY = 450;
const SPRING = { type: "spring", stiffness: 240, damping: 32, restDelta: 0.0005 } as const;

export default function Carousel({ drinks, present }: Props) {
  const count = drinks.length;
  const presentSet = useMemo(() => new Set(present), [present]);

  // The only UI state: which cup is active. `from` is just the cup we left,
  // kept so a long jump on the rail can slide it out next to the new one.
  const [{ index: active, from }, setNav] = useState({ index: 0, from: 0 });
  const drink = drinks[active];
  const [ordering, setOrdering] = useState(false);
  const [videoOn, setVideoOn] = useState(false);

  /** Continuous track position in slides: 0 = first cup centred. */
  const progress = useMotionValue(0);
  const hintOpacity = useMotionValue(1);

  const indexRef = useRef(0);
  const outgoingRef = useRef(0);
  const reduceRef = useRef(false);
  const animRef = useRef<AnimationPlaybackControls | null>(null);
  const jumpRef = useRef<{ dir: number; velocity: number } | null>(null);
  const interactedRef = useRef(false);
  const rootRef = useRef<HTMLElement>(null);

  const reduce = useReducedMotion() ?? false;
  useEffect(() => {
    reduceRef.current = reduce;
  }, [reduce]);

  const markInteracted = useCallback(() => {
    if (interactedRef.current) return;
    interactedRef.current = true;
    animate(hintOpacity, 0, { duration: 0.5 });
  }, [hintOpacity]);

  const settle = useCallback(
    (target: number, velocity = 0) => {
      animRef.current?.stop();
      animRef.current = animate(progress, target, {
        ...SPRING,
        velocity,
        onComplete: () => {
          outgoingRef.current = target;
          // A long jump is over: drop the cup we jumped from.
          setNav((s) => (s.from === s.index ? s : { ...s, from: s.index }));
        },
      });
    },
    [progress],
  );

  /** Move to `target` (clamped). `velocity` is in slides per second. */
  const go = useCallback(
    (rawTarget: number, velocity = 0) => {
      const target = Math.max(0, Math.min(count - 1, rawTarget));
      const current = indexRef.current;
      if (target === current) {
        settle(target, velocity);
        return;
      }
      markInteracted();
      outgoingRef.current = current;
      indexRef.current = target;
      if (Math.abs(target - current) > 1) {
        // Long jump: the layout effect below parks the old cup next to the
        // new one before the frame paints, then slides between them.
        jumpRef.current = { dir: Math.sign(target - current), velocity };
        setNav({ index: target, from: current });
        return;
      }
      setNav({ index: target, from: current });
      settle(target, velocity);
    },
    [count, markInteracted, settle],
  );

  useLayoutEffect(() => {
    const jump = jumpRef.current;
    if (!jump) return;
    jumpRef.current = null;
    animRef.current?.stop();
    progress.set(active - jump.dir);
    settle(active, jump.velocity);
  }, [active, progress, settle]);

  /* ---------- pointer drag (mouse + touch) ---------- */

  const drag = useRef<{
    id: number;
    startX: number;
    startP: number;
    width: number;
    moved: boolean;
    samples: { t: number; x: number }[];
  } | null>(null);

  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest("a, button")) return;
    animRef.current?.stop();
    // A new gesture starts from wherever the track is now.
    const p = progress.get();
    outgoingRef.current = indexRef.current;
    drag.current = {
      id: e.pointerId,
      startX: e.clientX,
      startP: p,
      width: e.currentTarget.clientWidth || window.innerWidth,
      moved: false,
      samples: [{ t: e.timeStamp, x: e.clientX }],
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Pointer already gone (e.g. synthetic events); the drag still works.
    }
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.startX;
    if (!g.moved && Math.abs(dx) < 4) return;
    if (!g.moved) {
      g.moved = true;
      markInteracted();
    }
    const i = indexRef.current;
    let p = g.startP - dx / g.width;
    // Rubber-band past the first and last cup.
    if (p < 0) p *= 0.3;
    if (p > count - 1) p = count - 1 + (p - (count - 1)) * 0.3;
    // Only the active cup and its neighbours are mounted.
    p = Math.max(i - 1, Math.min(i + 1, p));
    progress.set(p);
    g.samples.push({ t: e.timeStamp, x: e.clientX });
    if (g.samples.length > 12) g.samples.shift();
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLElement>) => {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    drag.current = null;
    if (!g.moved) {
      settle(indexRef.current);
      return;
    }
    // Release velocity from the last ~100ms of movement.
    const now = e.timeStamp;
    const recent = g.samples.filter((s) => now - s.t < 100);
    let vx = 0; // px/s, positive = pointer moving right
    if (recent.length >= 2) {
      const a = recent[0];
      const b = recent[recent.length - 1];
      if (b.t > a.t) vx = ((b.x - a.x) / (b.t - a.t)) * 1000;
    }
    const i = indexRef.current;
    const offset = progress.get() - i; // in slides, positive = heading to next
    let target = i;
    if (Math.abs(vx) > FLICK_VELOCITY) target = i - Math.sign(vx);
    else if (Math.abs(offset) > DRAG_THRESHOLD) target = i + Math.sign(offset);
    // Inertia: hand the release speed to the spring.
    go(target, -vx / g.width);
  };

  /* ---------- wheel / trackpad + keyboard ---------- */

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let acc = 0;
    let locked = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const release = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        locked = false;
        acc = 0;
      }, 200);
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); // stop the browser's swipe-to-go-back
      release();
      if (locked) return; // ignore the tail of one trackpad swipe
      acc += e.deltaX;
      if (Math.abs(acc) > 40) {
        locked = true;
        go(indexRef.current + Math.sign(acc));
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowRight") go(indexRef.current + 1);
      else if (e.key === "ArrowLeft") go(indexRef.current - 1);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [go]);

  /* ---------- which slides are mounted ---------- */

  const longJump = Math.abs(from - active) > 1;
  const jumpDir = Math.sign(active - from);
  const mounted: { index: number; position: number }[] = [];
  for (let i = active - 1; i <= active + 1; i++) {
    if (i < 0 || i >= count) continue;
    if (longJump && i === active - jumpDir) {
      mounted.push({ index: from, position: i });
    } else {
      mounted.push({ index: i, position: i });
    }
  }

  const t = drink.theme;
  // Over real video every colour world reads as a light-on-dark scene.
  const worldVars = (
    videoOn
      ? {
          "--c-text": "#f7ede1",
          "--c-muted": "#d6c3ab",
          "--c-accent": "#e6b887",
          "--c-on-accent": "#1c130c",
        }
      : {
          "--c-text": t.text,
          "--c-muted": t.muted,
          "--c-accent": t.accent,
          "--c-on-accent": t.onAccent,
        }
  ) as CSSProperties;

  const fade = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -6 },
      };
  const fadeTransition = { duration: 0.28, ease: "easeOut" } as const;

  return (
    <main
      ref={rootRef}
      className="world relative h-dvh w-full touch-none overflow-hidden text-ink select-none"
      style={worldVars}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      aria-roledescription="carousel"
      aria-label="SIX & CO coffees"
    >
      {/* colour worlds: one layer per drink, cross-faded on slide change */}
      <div aria-hidden className="absolute inset-0">
        {drinks.map((d, i) => (
          <div
            key={d.slug}
            className="world-layer absolute inset-0"
            style={{
              opacity: i === active ? 1 : 0,
              background: `radial-gradient(ellipse 60% 55% at 50% 42%, ${d.theme.glow}, transparent 70%), linear-gradient(155deg, ${d.theme.bgFrom}, ${d.theme.bgTo})`,
            }}
          />
        ))}
      </div>

      <CafeBackdrop progress={progress} onVideo={setVideoOn} />
      {videoOn && (
        <div aria-hidden className="absolute inset-0">
          {drinks.map((d, i) => (
            <div
              key={d.slug}
              className="world-layer absolute inset-0"
              style={{
                opacity: i === active ? 1 : 0,
                background: `linear-gradient(90deg, rgba(10,6,3,0.72), rgba(10,6,3,0.34) 50%, rgba(10,6,3,0.72)), ${d.theme.bgTo}55`,
              }}
            />
          ))}
        </div>
      )}

      {/* slides: cup + floating elements */}
      <div className="absolute inset-0">
        {mounted.map(({ index, position }) => (
          <Slide
            key={`${drinks[index].slug}@${position}`}
            drink={drinks[index]}
            index={index}
            position={position}
            progress={progress}
            outgoingRef={outgoingRef}
            reduceRef={reduceRef}
            present={presentSet}
            isActive={index === active}
            preload={index === 0}
          />
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {`${active + 1} of ${count}: ${drink.name}`}
      </p>

      {/* top bar */}
      <header className="absolute inset-x-0 top-0 z-20 flex h-[var(--header)] items-center justify-between px-5 pt-[env(safe-area-inset-top)] lg:px-12">
        <span className="font-display text-[15px] font-semibold tracking-[0.22em]">
          SIX &amp; CO
        </span>
        <nav aria-label="Main">
          <ul className="flex gap-6 text-sm font-medium tracking-wide">
            <li>
              <Link href="/menu" className="opacity-80 transition-opacity hover:opacity-100">
                Menu
              </Link>
            </li>
            <li>
              <Link href="/visit" className="opacity-80 transition-opacity hover:opacity-100">
                Visit
              </Link>
            </li>
          </ul>
        </nav>
      </header>

      {/* desktop: left column */}
      <section className="absolute top-1/2 left-12 z-10 hidden w-[min(340px,24vw)] -translate-y-[56%] lg:block xl:left-16">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={drink.slug} {...fade} transition={fadeTransition}>
            <h1 className="font-display text-[clamp(3rem,5.2vw,5.25rem)] leading-[0.92] font-medium tracking-[-0.02em]">
              {drink.name}
            </h1>
            <p className="mt-4 text-lg font-medium text-accent">{drink.tagline}</p>
            <p className="mt-3 max-w-[30ch] text-[15px] leading-relaxed text-muted">
              {drink.description}
            </p>
            <Chips chips={drink.chips} className="mt-6" />
            <OrderButton className="mt-8" onClick={() => setOrdering(true)} />
          </motion.div>
        </AnimatePresence>
      </section>

      {/* desktop: right column */}
      <aside className="absolute top-1/2 right-12 z-10 hidden w-[min(260px,19vw)] -translate-y-[56%] lg:block xl:right-16">
        <AnimatePresence mode="wait" initial={false}>
          <motion.dl key={drink.slug} {...fade} transition={fadeTransition} className="text-sm">
            <Row label="Price" value={drink.price} big />
            <Row label="Roast" value={drink.roast} />
            <Row label="Serve" value={drink.serve} />
          </motion.dl>
        </AnimatePresence>
      </aside>

      {/* mobile: name + tagline under the cup */}
      <section className="absolute inset-x-0 top-[calc(var(--cup-top)+var(--cup)*0.9)] z-10 px-6 text-center lg:hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={drink.slug} {...fade} transition={fadeTransition}>
            <h1 className="font-display text-[2.6rem] leading-none font-medium tracking-[-0.02em]">
              {drink.name}
            </h1>
            <p className="mt-2 text-base font-medium text-accent">{drink.tagline}</p>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* bottom: rail (both) + chips/button (mobile) */}
      <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center px-5 pb-[max(16px,env(safe-area-inset-bottom))] lg:pb-7">
        <motion.p
          aria-hidden
          style={{ opacity: hintOpacity }}
          className="mb-2 flex items-center gap-2 text-[11px] font-medium tracking-[0.3em] text-muted uppercase"
        >
          <span>←</span>drag<span>→</span>
        </motion.p>
        <Rail drinks={drinks} active={active} present={presentSet} onPick={(i) => go(i)} />
        <div className="mt-4 flex w-full max-w-md flex-col items-center gap-3 lg:hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={drink.slug} {...fade} transition={fadeTransition}>
              <Chips chips={drink.chips} className="justify-center" />
            </motion.div>
          </AnimatePresence>
          <OrderButton className="w-full" onClick={() => setOrdering(true)} />
        </div>
      </div>
      {ordering && <OrderModal key={drink.slug} drink={drink} onClose={() => setOrdering(false)} />}
    </main>
  );
}

function Chips({ chips, className = "" }: { chips: string[]; className?: string }) {
  return (
    <ul className={`flex min-h-7 flex-wrap gap-2 ${className}`}>
      {chips.length > 0
        ? chips.map((c) => (
            <li
              key={c}
              className="rounded-full border border-accent/45 px-3 py-1 text-xs font-medium"
            >
              {c}
            </li>
          ))
        : [0, 1, 2].map((k) => (
            <li key={k} className="pending py-1">
              chip: copy needed
            </li>
          ))}
    </ul>
  );
}

function OrderButton({ className = "", onClick }: { className?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-12 rounded-full bg-accent px-7 text-[15px] font-semibold text-on-accent shadow-[0_10px_30px_-12px_rgba(0,0,0,0.5)] transition-transform hover:-translate-y-0.5 active:translate-y-0 ${className}`}
    >
      Order this cup
    </button>
  );
}

function Row({ label, value, big }: { label: string; value: string | null; big?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-current/15 py-4">
      <dt className="text-xs font-medium tracking-[0.2em] text-muted uppercase">{label}</dt>
      <dd className={big ? "font-display text-3xl" : "text-[15px] font-medium"}>
        {value ?? <span className="pending">copy needed</span>}
      </dd>
    </div>
  );
}

function Rail({
  drinks,
  active,
  present,
  onPick,
}: {
  drinks: Drink[];
  active: number;
  present: Set<string>;
  onPick: (i: number) => void;
}) {
  return (
    <ul className="flex items-end gap-1.5 sm:gap-2" aria-label="All cups">
      {drinks.map((d, i) => {
        const src = cupSrc(d.slug);
        const on = i === active;
        return (
          <li key={d.slug}>
            <button
              type="button"
              onClick={() => onPick(i)}
              aria-label={d.name}
              aria-current={on ? "true" : undefined}
              className={`relative block size-12 rounded-full transition-[opacity,transform,box-shadow] duration-300 lg:size-14 ${
                on
                  ? "scale-110 bg-white/10 opacity-100 shadow-[0_0_0_2px_var(--c-accent)]"
                  : "opacity-55 hover:opacity-90"
              }`}
            >
              <AssetImage
                kind="cup"
                src={src}
                present={present.has(src)}
                alt=""
                size={2048}
                sizes="56px"
                className="h-full w-full object-contain"
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

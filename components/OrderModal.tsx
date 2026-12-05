"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Drink } from "@/data/drinks";

const SLOTS = ["As soon as possible", "In 15 minutes", "In 30 minutes", "In 1 hour"];

/** Pickup order form. No backend: submitting only shows a confirmation. */
export default function OrderModal({ drink, onClose }: { drink: Drink; onClose: () => void }) {
  const [done, setDone] = useState<{ ref: string; name: string } | null>(null);
  const [qty, setQty] = useState(1);
  const firstRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const unit = Number(drink.price?.replace(/[^0-9]/g, "") ?? 0);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setDone({
      ref: "SC-" + Math.floor(1000 + Math.random() * 9000),
      name: String(f.get("name") || "").split(" ")[0],
    });
  };

  const field =
    "mt-1.5 h-12 w-full rounded-xl border border-black/15 bg-white px-4 text-[15px] text-[#1a1410] outline-none focus:border-[#8a4b1f] focus:ring-2 focus:ring-[#c89b6d]/40";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Order ${drink.name}`}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-[#fbf4ea] p-6 text-[#1a1410] shadow-2xl sm:rounded-3xl sm:p-8">
        {done ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#8a4b1f] text-2xl text-white">✓</div>
            <h2 className="mt-5 font-display text-3xl">Thanks{done.name ? `, ${done.name}` : ""}</h2>
            <p className="mt-2 text-[#5b4636]">
              Your {drink.name} {qty > 1 ? `(x${qty}) ` : ""}is being made. Order {done.ref}.
            </p>
            <p className="mt-1 text-sm text-[#5b4636]/80">This is a demo, no order was sent.</p>
            <button onClick={onClose} className="mt-7 h-12 w-full rounded-full bg-[#8a4b1f] font-semibold text-white">
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium tracking-[0.2em] text-[#8a4b1f] uppercase">Pickup order</p>
                <h2 className="mt-1 font-display text-3xl">{drink.name}</h2>
              </div>
              <button type="button" onClick={onClose} aria-label="Close" className="-mt-1 -mr-2 size-10 rounded-full text-2xl text-[#5b4636] hover:bg-black/5">
                ×
              </button>
            </div>

            <label className="mt-5 block text-sm font-medium">
              Name
              <input ref={firstRef} name="name" required autoComplete="name" className={field} placeholder="Your name" />
            </label>
            <label className="mt-4 block text-sm font-medium">
              Phone
              <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" pattern="[0-9+ ]{8,15}" className={field} placeholder="01x xxxx xxxx" />
            </label>
            <div className="mt-4 grid grid-cols-[1fr_auto] gap-3">
              <label className="block text-sm font-medium">
                Pickup
                <select name="slot" className={field}>
                  {SLOTS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
              <div className="text-sm font-medium">
                Qty
                <div className="mt-1.5 flex h-12 items-center rounded-xl border border-black/15 bg-white">
                  <button type="button" aria-label="Fewer" onClick={() => setQty((q) => Math.max(1, q - 1))} className="size-11 text-xl">−</button>
                  <span className="w-6 text-center">{qty}</span>
                  <button type="button" aria-label="More" onClick={() => setQty((q) => Math.min(9, q + 1))} className="size-11 text-xl">+</button>
                </div>
              </div>
            </div>
            <label className="mt-4 block text-sm font-medium">
              Note (optional)
              <input name="note" className={field} placeholder="Oat milk, extra hot..." />
            </label>

            <div className="mt-6 flex items-baseline justify-between border-t border-black/10 pt-4">
              <span className="text-sm text-[#5b4636]">Pay at the counter</span>
              <span className="font-display text-2xl">EGP {unit * qty}</span>
            </div>
            <button type="submit" className="mt-4 h-12 w-full rounded-full bg-[#8a4b1f] font-semibold text-white">
              Place order
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

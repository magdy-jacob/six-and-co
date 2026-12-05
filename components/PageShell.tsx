import Link from "next/link";
import type { ReactNode } from "react";

/** Shared frame for the simple inner pages (the home page itself does not scroll). */
export default function PageShell({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="fixed inset-0 overflow-y-auto bg-[#17100c] text-[#f3e9dd]" style={{ background: "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(200,155,109,0.18), transparent 70%), #17100c" }}>
      <header className="mx-auto flex h-[76px] max-w-5xl items-center justify-between px-5 sm:px-6">
        <Link href="/" className="font-display text-[15px] font-semibold tracking-[0.22em]">
          SIX &amp; CO
        </Link>
        <nav aria-label="Main">
          <ul className="flex gap-6 text-sm font-medium tracking-wide">
            <li><Link href="/" className="opacity-80 hover:opacity-100">Cups</Link></li>
            <li><Link href="/menu" className="opacity-80 hover:opacity-100">Menu</Link></li>
            <li><Link href="/visit" className="opacity-80 hover:opacity-100">Visit</Link></li>
          </ul>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-5 sm:px-6 pt-10 pb-24">
        <h1 className="font-display text-5xl font-medium tracking-[-0.02em] sm:text-6xl">{title}</h1>
        <p className="mt-4 max-w-xl text-lg text-[#b9a690]">{intro}</p>
        <div className="mt-12">{children}</div>
      </main>
    </div>
  );
}

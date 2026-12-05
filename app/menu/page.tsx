import Image from "next/image";
import Link from "next/link";
import PageShell from "@/components/PageShell";
import { cupSrc, drinks } from "@/data/drinks";

export const metadata = { title: "Menu | SIX & CO" };

export default function MenuPage() {
  return (
    <PageShell title="Menu" intro="Six coffees, made to order. Hot or iced where marked. Prices in EGP.">
      <ul className="grid gap-5 sm:grid-cols-2">
        {drinks.map((d) => (
          <li key={d.slug} className="flex items-center gap-5 rounded-3xl border border-white/10 bg-white/[0.04] p-5">
            <Image src={cupSrc(d.slug)} alt={d.name} width={120} height={120} className="size-28 shrink-0 object-contain" />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-2xl">{d.name}</h2>
                <span className="font-display text-xl" style={{ color: d.theme.accent }}>{d.price}</span>
              </div>
              <p className="mt-1 text-sm text-[#b9a690]">{d.tagline} {d.description}</p>
              <p className="mt-2 text-xs tracking-wide text-[#b9a690]/80">{d.roast} roast · {d.serve}</p>
            </div>
          </li>
        ))}
      </ul>
      <Link href="/" className="mt-10 inline-block rounded-full bg-[#c89b6d] px-7 py-3 text-[15px] font-semibold text-[#1a1410]">
        See the cups and order
      </Link>
    </PageShell>
  );
}

import Image from "next/image";
import Link from "next/link";
import PageShell from "@/components/PageShell";
import { cupSrc, drinks } from "@/data/drinks";

export const metadata = { title: "Menu | SIX & CO" };

export default function MenuPage() {
  return (
    <PageShell title="Menu" intro="Six coffees, made to order. Hot or iced where marked. Prices in EGP.">
      <ul className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
        {drinks.map((d) => (
          <li key={d.slug} className="flex min-w-0 flex-col items-center gap-3 rounded-3xl border border-white/10 bg-white/[0.04] p-4 text-center sm:flex-row sm:gap-5 sm:p-5 sm:text-left">
            <Image src={cupSrc(d.slug)} alt={d.name} width={120} height={120} className="size-28 shrink-0 object-contain min-[400px]:size-32 sm:size-28" />
            <div className="min-w-0 flex-1">
              <div>
                <h2 className="font-display text-lg min-[400px]:text-xl sm:text-2xl">{d.name}</h2>
                <p className="mt-0.5 font-display text-base whitespace-nowrap min-[400px]:text-lg sm:text-xl" style={{ color: "#e0b183" }}>{d.price}</p>
              </div>
              <p className="mt-2 text-[13px] leading-snug text-[#b9a690] min-[400px]:text-sm">{d.tagline} {d.description}</p>
              <p className="mt-2 text-[11px] tracking-wide text-[#b9a690]/80 min-[400px]:text-xs">{d.roast} roast · {d.serve}</p>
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

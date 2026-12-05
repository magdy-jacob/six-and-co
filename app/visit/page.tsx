import PageShell from "@/components/PageShell";

export const metadata = { title: "Visit | SIX & CO" };

const hours = [
  ["Saturday to Thursday", "8:00 AM to 11:00 PM"],
  ["Friday", "2:00 PM to 12:00 AM"],
];

export default function VisitPage() {
  return (
    <PageShell title="Visit" intro="A small corner cafe with six coffees and not much else. Come in, sit by the window.">
      <div className="grid gap-6 sm:grid-cols-2">
        <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-7">
          <h2 className="text-xs font-medium tracking-[0.2em] text-[#b9a690] uppercase">Find us</h2>
          <p className="mt-4 font-display text-2xl">12 Corniche Road</p>
          <p className="mt-1 text-[#b9a690]">Alexandria, Egypt</p>
          <p className="mt-6 text-sm text-[#b9a690]">Sample address for this demo site.</p>
        </section>
        <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-7">
          <h2 className="text-xs font-medium tracking-[0.2em] text-[#b9a690] uppercase">Hours</h2>
          <dl className="mt-4 space-y-4">
            {hours.map(([d, h]) => (
              <div key={d}>
                <dt className="text-[#b9a690]">{d}</dt>
                <dd className="font-display text-xl">{h}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-7 sm:col-span-2">
          <h2 className="text-xs font-medium tracking-[0.2em] text-[#b9a690] uppercase">Contact</h2>
          <p className="mt-4 text-lg">hello@sixandco.example</p>
          <p className="text-[#b9a690]">+20 100 000 0000 (demo number)</p>
        </section>
      </div>
    </PageShell>
  );
}

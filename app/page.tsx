import fs from "node:fs";
import path from "node:path";
import Carousel from "@/components/Carousel";
import { cupSrc, drinks, floatSrc } from "@/data/drinks";

/**
 * Checks which generated images exist, at build time (or per request in dev).
 * Anything missing is drawn as a neutral grey placeholder on the client.
 */
function listPresentAssets(): string[] {
  const wanted = drinks.flatMap((d) => [
    cupSrc(d.slug),
    ...d.floats.map((f) => floatSrc(d.slug, f.n)),
  ]);
  return wanted.filter((src) =>
    fs.existsSync(path.join(process.cwd(), "public", src)),
  );
}

export default function Home() {
  return <Carousel drinks={drinks} present={listPresentAssets()} />;
}

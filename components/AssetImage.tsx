import Image from "next/image";

type Kind = "cup" | "float";

const PLACEHOLDER_SVG: Record<Kind, string> = {
  // Neutral grey cup silhouette inside the central 70% of the square,
  // matching where the real renders place the cup.
  cup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="31" y="17" width="38" height="7" rx="2" fill="#8f8f8f"/><path d="M33 26h34l-4.5 58a3 3 0 0 1-3 2.8H40.5a3 3 0 0 1-3-2.8z" fill="#a3a3a3"/><rect x="34.5" y="44" width="31" height="16" fill="#8f8f8f"/></svg>`,
  float: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="30" fill="#a3a3a3"/></svg>`,
};

const dataUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

type Props = {
  src: string;
  present: boolean;
  kind: Kind;
  alt: string;
  /** Natural size of the PNG (cups 2048, floats 1024). */
  size: number;
  sizes: string;
  className?: string;
  preload?: boolean;
};

/**
 * next/image for a generated asset, or a grey placeholder whose alt text
 * names the exact file that is expected in public/generated/.
 */
export default function AssetImage({
  src,
  present,
  kind,
  alt,
  size,
  sizes,
  className,
  preload,
}: Props) {
  if (!present) {
    const file = src.split("/").pop();
    return (
      <Image
        src={dataUri(PLACEHOLDER_SVG[kind])}
        alt={`Placeholder: missing public/generated/${file}`}
        width={size}
        height={size}
        className={className}
        draggable={false}
        unoptimized
      />
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      sizes={sizes}
      className={className}
      draggable={false}
      preload={preload}
    />
  );
}

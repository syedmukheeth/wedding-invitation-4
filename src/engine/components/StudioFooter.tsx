import { brand } from "@/config/brand";

/** The studio's door-arch mark, drawn the same as on the showcase site. */
export function StudioLogo({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="studio-gold">
      <path
        d="M16 56V30C16 22 23 17 28 13.5 30 12 31 10 32 8 33 10 34 12 36 13.5 41 17 48 22 48 30V56"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <circle cx="32" cy="36" r="3.2" fill="currentColor" />
      <path d="M30.6 38.5h2.8l1 8h-4.8z" fill="currentColor" />
    </svg>
  );
}

/**
 * Studio band at the foot of every invitation. Identical on all designs and the showcase:
 * night graphite, antique gold, Newsreader wordmark, Hanken Grotesk text. English only, on purpose.
 */
export function StudioFooter() {
  return (
    <div className="studio" lang="en" dir="ltr">
      <div className="studio-inner">
        <a href={brand.url} className="studio-mark" target="_blank" rel="noopener">
          <StudioLogo /> {brand.name}
        </a>
        <p className="studio-tag">{brand.tagline}</p>
        <p className="studio-line">
          Wedding websites, made for each guest.{" "}
          <a href={brand.url} target="_blank" rel="noopener">
            See all designs
          </a>
        </p>
        <p className="studio-copy">© 2026 {brand.name}</p>
      </div>
    </div>
  );
}

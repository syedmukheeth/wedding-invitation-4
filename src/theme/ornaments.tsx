import type { CSSProperties, ReactNode } from "react";
import type { EventIconName, InfoIconName } from "@/engine/types";

/** Gopuram silhouette in a 0 to 100 box: stepped tiers to a kalasam point. Same outline as the --arch-mask in globals.css. */
export const ARCH_D =
  "M0 100 L0 34 L8 34 L8 26 L16 26 L16 18 L26 18 L26 11 L38 11 L38 5 L46 5 L50 0 L54 5 L62 5 L62 11 L74 11 L74 18 L84 18 L84 26 L92 26 L92 34 L100 34 L100 100 Z";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

type Svg = { className?: string; style?: CSSProperties };

export function ArchFrame({ className }: Svg) {
  return (
    <svg className={className} viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden>
      <path d={ARCH_D} stroke="currentColor" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** A short strand of mango leaves, the thoranam over every Telugu doorway, printed in kumkum like the card. */
export function Divider({ className }: Svg) {
  return (
    <svg className={className} viewBox="0 0 240 30" fill="none" aria-hidden>
      <path d="M4 6Q120 22 236 6" stroke="currentColor" strokeWidth="0.9" />
      {range(9).map((i) => {
        const x = 24 + i * 24;
        const t = x / 240;
        const y = 6 + 32 * t * (1 - t);
        // Leaves are always solid kumkum; the thread takes the caller's colour.
        return <path key={i} d={`M${x} ${y.toFixed(1)}c4 5 4 12 0 18c-4-6-4-13 0-18Z`} style={{ fill: "var(--color-gold)" }} fillOpacity={i % 2 ? 0.75 : 1} />;
      })}
    </svg>
  );
}

/** Dot grid of a pulli muggu: 1, 3, 5, 7, 5, 3, 1. Coordinates on a 400 box. */
const DOTS = (() => {
  const rows = [1, 3, 5, 7, 5, 3, 1];
  const step = 44;
  const pts: [number, number][] = [];
  rows.forEach((count, r) => {
    for (let c = 0; c < count; c++) pts.push([200 + (c - (count - 1) / 2) * step, 200 + (r - 3) * step]);
  });
  return pts;
})();

/**
 * Generative muggu (kolam): the dot grid, a loop around every dot, a lotus at the centre
 * and an outer ring of petals. Paths with class "draw" are drawn on by the hero.
 */
export function Muggu({ className }: Svg) {
  return (
    <svg className={className} viewBox="0 0 400 400" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden>
      <g strokeWidth="1.2">
        {DOTS.map(([x, y], i) => (
          <circle key={`l${i}`} className="draw" cx={x} cy={y} r="17" />
        ))}
        {range(8).map((i) => (
          <path key={`p${i}`} className="draw" transform={`rotate(${i * 45} 200 200)`} d="M200 200C214 176 214 150 200 128C186 150 186 176 200 200Z" />
        ))}
        <circle className="draw" cx="200" cy="200" r="176" />
        {range(24).map((i) => (
          <path key={`o${i}`} className="draw" transform={`rotate(${i * 15} 200 200)`} d="M200 24C208 14 208 6 200 0C192 6 192 14 200 24Z" />
        ))}
      </g>
      <g fill="currentColor" stroke="none">
        {DOTS.map(([x, y], i) => (
          <circle key={`d${i}`} cx={x} cy={y} r="2.6" />
        ))}
      </g>
    </svg>
  );
}

export function Mandala({ className }: Svg) {
  return <Muggu className={className} />;
}

const EVENT_ICONS: Partial<Record<EventIconName, ReactNode>> = {
  haldi: (
    <>
      <path d="M8 24h32c-1.5 9-8 15-16 15S9.5 33 8 24Z" />
      <path d="M14 24c2-5 6-7.5 10-7.5S32 19 34 24" />
      <path d="M31 15c2.5-6 8.5-7.5 12-6.5-1 4.5-5.5 8-11 8" />
    </>
  ),
  ceremony: (
    <>
      <path d="M10 30c0-10 6-17 14-17s14 7 14 17" />
      <path d="M8 30h32v4H8z" />
      <path d="M24 13c-2.2-1.8-2.2-4.2 0-6.5 2.2 2.3 2.2 4.7 0 6.5Z" />
      <path d="M16 40h16" />
    </>
  ),
  sangeet: (
    <>
      <ellipse cx="14" cy="26" rx="5" ry="10" />
      <ellipse cx="34" cy="26" rx="5" ry="10" />
      <path d="M14 16h20M14 36h20" />
      <path d="M17 17l3.5 18M24 17l-3.5 18M24 17l3.5 18M31 17l-3.5 18" />
    </>
  ),
  wedding: (
    <>
      <path d="M16 22h16l3 6c1 9-5 14-11 14s-12-5-11-14Z" />
      <path d="M18 22c1-3 3-5 6-5s5 2 6 5" />
      <path d="M24 17c-3-5-9-7-14-5 3 4 9 6 14 5ZM24 17c3-5 9-7 14-5-3 4-9 6-14 5Z" />
    </>
  ),
  reception: (
    <>
      <path d="M6 34c6-14 30-20 36-12-4 9-22 16-36 12Z" />
      <path d="M8 33c10-6 22-10 32-11" />
      <circle cx="20" cy="27" r="2.4" />
      <circle cx="28" cy="25" r="2.4" />
    </>
  ),
};

const FALLBACK_ICON = <circle cx="24" cy="24" r="12" />;

export function EventIcon({ name, className }: Svg & { name: EventIconName }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {EVENT_ICONS[name] ?? FALLBACK_ICON}
    </svg>
  );
}

const INFO_ICONS: Record<InfoIconName, ReactNode> = {
  plane: <path d="M10.2 21.5 13 14.2l6.6-1.3a1.7 1.7 0 0 0 0-3.4L13 8.3 10.2 1.5H8.4l1.2 6.8-4.9.9-2-2.2H1.5L2.8 12l-1.3 4.5h1.2l2-2.2 4.9.9-1.2 6.8z" />,
  hotel: (
    <>
      <path d="M4 21V5.5L12 3l8 2.5V21" />
      <path d="M2.5 21h19M9 21v-4h6v4M8 8h2M14 8h2M8 12h2M14 12h2" />
    </>
  ),
  weather: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  dress: (
    <>
      <path d="M12 3.5a2 2 0 1 1 2 2c-1 0-2 .7-2 1.7" />
      <path d="M12 7.2 3 13h18z" />
      <path d="M7 13l-1.5 8h13L17 13" />
    </>
  ),
  gift: (
    <>
      <rect x="3" y="9" width="18" height="12" rx="1" />
      <path d="M2.5 9h19M12 9v12" />
      <path d="M12 9C10 5 6.5 4.5 6.5 6.8 6.5 8.6 9.5 9 12 9ZM12 9c2-4 5.5-4.5 5.5-2.2 0 1.8-3 2.2-5.5 2.2Z" />
    </>
  ),
  car: (
    <>
      <path d="M3 16.5v-4l2.2-5.2A2 2 0 0 1 7 6h10a2 2 0 0 1 1.8 1.3L21 12.5v4" />
      <path d="M2.5 16.5h19M6.5 19.5v-3M17.5 19.5v-3M3 12.5h18" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 11v6M12 7.5v.5" />
    </>
  ),
};

export function InfoIcon({ name, className }: Svg & { name: InfoIconName }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {INFO_ICONS[name]}
    </svg>
  );
}

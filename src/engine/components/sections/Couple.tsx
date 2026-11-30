"use client";

import Image from "next/image";
import { useRef } from "react";
import { ArchFrame } from "@/theme";
import { useReveals } from "../../hooks/useReveals";
import { dateParts } from "../../lib/dates";
import { gsap, MOTION, useGSAP } from "../../lib/gsap";
import { useLang } from "../../lib/i18n";
import type { ResolvedWedding } from "../../types";
import { SectionHeading } from "../SectionHeading";

/** The bride and groom as two arch portraits, then a short text-only timeline of how they met. */
export function Couple({ wedding: w }: { wedding: ResolvedWedding }) {
  const root = useRef<HTMLElement>(null);
  const { t, pick } = useLang();
  useReveals(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.animate, () => {
        gsap.utils.toArray<HTMLElement>(".portrait-img", root.current).forEach((img) => {
          gsap.fromTo(
            img,
            { scale: 1.18 },
            { scale: 1.02, ease: "none", scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: true } },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const weddingYear = dateParts(w.weddingDate, "en").year;
  if (!w.portraits.length && !w.milestones.length) return null;

  return (
    <section ref={root} className="relative px-5 py-24" aria-labelledby="couple-title">
      <SectionHeading id="couple-title" title={w.portraits.length ? t("theCouple") : t("howItBegan")} />

      {w.portraits.length ? (
      <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-4 sm:gap-10">
        {w.portraits.map((p) => (
          <figure key={p.name.en} data-reveal className="text-center">
            <div className="relative mx-auto aspect-[3/4] w-full max-w-[340px]">
              <div className="arch-mask absolute inset-0 overflow-hidden bg-bg-3">
                <Image
                  src={p.image.src}
                  alt={pick(p.image.alt)}
                  fill
                  sizes="(min-width: 768px) 340px, 45vw"
                  className="portrait-img object-cover"
                  style={{ objectPosition: p.image.focus }}
                />
              </div>
              <ArchFrame className="pointer-events-none absolute inset-0 h-full w-full text-gold" />
            </div>
            <figcaption className="mt-5">
              <span className="block text-[13px] text-gold">{pick(p.role)}</span>
              <span className="block pb-1 font-display text-[clamp(26px,6vw,40px)] italic leading-[1.15] text-ink">
                {pick(p.name)}
              </span>
              <span className="mx-auto mt-1 block max-w-[30ch] text-[15px] leading-relaxed text-ink-2">{pick(p.line)}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      ) : null}

      {w.milestones.length ? (
      <div className={w.portraits.length ? "mx-auto mt-20 max-w-4xl" : "mx-auto mt-14 max-w-4xl"}>
        {w.portraits.length ? (
          <h3 data-reveal className="text-center font-display text-[30px] italic text-ink">
            {t("howItBegan")}
          </h3>
        ) : null}
        <ol className="milestones mt-10 grid gap-0 md:grid-cols-4 md:gap-8">
          {w.milestones.map((m) => (
            <li key={m.year} data-reveal className="milestone">
              <span className="block font-caps text-[30px] leading-none text-gold">
                {m.year === "{wedding}" ? weddingYear : m.year}
              </span>
              <span className="mt-3 block text-[17px] leading-relaxed text-ink-2">{pick(m.text)}</span>
            </li>
          ))}
        </ol>
      </div>
      ) : null}
    </section>
  );
}

"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArchFrame } from "@/theme";
import { useReveals } from "../../hooks/useReveals";
import { useLang } from "../../lib/i18n";
import type { ResolvedWedding } from "../../types";
import { SectionHeading } from "../SectionHeading";

export function Gallery({ wedding: w }: { wedding: ResolvedWedding }) {
  const root = useRef<HTMLElement>(null);
  const { t, pick } = useLang();
  const [open, setOpen] = useState<number | null>(null);
  useReveals(root);

  const count = w.gallery.length;
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (dir: 1 | -1) => setOpen((i) => (i === null ? i : (i + dir + count) % count)),
    [count],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, step]);

  if (!count) return null;
  const current = open === null ? null : w.gallery[open];

  return (
    <section ref={root} className="relative py-24" aria-labelledby="gallery-title">
      <div className="px-6">
        <SectionHeading id="gallery-title" title={t("gallery")} hint={t("galleryHint")} />
      </div>
      <div
        data-reveal
        data-lenis-prevent
        className="gallery-track mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[15vw] pb-6 md:px-[max(6vw,calc((100vw-1100px)/2))]"
      >
        {w.gallery.map((img, i) => (
          <button
            key={img.src}
            type="button"
            onClick={() => setOpen(i)}
            className="relative aspect-[3/4] w-[70vw] max-w-[300px] shrink-0 snap-center"
            aria-label={pick(img.alt)}
          >
            <span className="arch-mask absolute inset-0 overflow-hidden bg-bg-3">
              <Image
                src={img.src}
                alt=""
                fill
                sizes="(min-width: 768px) 300px, 70vw"
                className="object-cover transition-transform duration-700 hover:scale-[1.04]"
                style={{ objectPosition: img.focus }}
              />
            </span>
            <ArchFrame className="pointer-events-none absolute inset-0 h-full w-full text-gold" />
          </button>
        ))}
      </div>

      {current ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-bg/95 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={pick(current.alt)}
          onClick={close}
        >
          <div className="relative h-[82svh] w-full max-w-3xl">
            <Image src={current.src} alt={pick(current.alt)} fill sizes="100vw" className="object-contain" />
          </div>
          <button type="button" className="fab absolute end-4 top-4" onClick={close} aria-label={t("close")}>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <button
            type="button"
            className="fab absolute start-3 top-1/2 -translate-y-1/2"
            onClick={(e) => {
              e.stopPropagation();
              step(-1);
            }}
            aria-label={t("previous")}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 rtl:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            className="fab absolute end-3 top-1/2 -translate-y-1/2"
            onClick={(e) => {
              e.stopPropagation();
              step(1);
            }}
            aria-label={t("next")}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 rtl:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      ) : null}
    </section>
  );
}

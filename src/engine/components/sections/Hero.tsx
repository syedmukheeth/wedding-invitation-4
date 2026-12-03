"use client";

import { useId, useRef, type ReactNode } from "react";
import { dateParts } from "../../lib/dates";
import { gsap, MOTION, useGSAP } from "../../lib/gsap";
import { useLang } from "../../lib/i18n";
import type { ResolvedWedding } from "../../types";
import { Countdown } from "../Countdown";

/**
 * The names are a window. The page starts as a solid ground with the couple's names cut out of it,
 * so the venue shows only through the letters. Scrolling pushes the camera through the letters
 * until the ground falls away and the whole venue is on screen, then the invitation line arrives.
 * Reduced motion: a plain photograph with the names and the line, no pinning.
 */
export function Hero({
  wedding: w,
  guestLine,
  revealed,
}: {
  wedding: ResolvedWedding;
  guestLine: ReactNode;
  revealed: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  const maskId = `names-${useId().replace(/:/g, "")}`;
  const { t, pick, lang } = useLang();
  const d = dateParts(w.weddingDate, lang);
  const avif = w.heroImage.src.replace(/\.(webp|jpg|jpeg|png)$/, ".avif");
  const a = pick(w.couple.a.short);
  const b = pick(w.couple.b.short);

  // The cut-out letters settle in once the gate has opened.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.animate, () => {
        if (!revealed) {
          gsap.set(".nw-svg", { autoAlpha: 0 });
          return;
        }
        gsap.fromTo(".nw-svg", { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 1.6, ease: "expo.out" });
      });
      return () => mm.revert();
    },
    { dependencies: [revealed], scope: root, revertOnUpdate: true },
  );

  // The push through the letters.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.animate, () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
        });
        tl.fromTo(".nw-photo", { scale: 1.3 }, { scale: 1, duration: 1 }, 0)
          .to(".nw-mask", { scale: 9, duration: 0.62, ease: "power2.in" }, 0)
          .to(".nw-mask", { autoAlpha: 0, duration: 0.12 }, 0.5)
          .fromTo(".nw-shade", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.5)
          .fromTo(".nw-copy > *", { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.2 }, 0.62);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <header ref={root} className="namewin relative h-[280svh]">
      <h1 className="sr-only">
        {a} {t("amp")} {b}
      </h1>
      <div className="nw-stage sticky top-0 h-svh overflow-hidden">
        <picture>
          <source srcSet={avif} type="image/avif" />
          <img
            src={w.heroImage.src}
            alt=""
            className="nw-photo absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: w.heroImage.focus }}
            decoding="async"
            fetchPriority="high"
          />
        </picture>
        <div className="nw-shade absolute inset-0" aria-hidden />

        <div className="nw-mask absolute inset-0" aria-hidden>
          <svg className="nw-svg h-full w-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
                <rect width="100%" height="100%" fill="white" />
                <text x="50%" y="41%" textAnchor="middle" dominantBaseline="middle" className="nw-name" fill="black">
                  {a}
                </text>
                <text x="50%" y="53%" textAnchor="middle" dominantBaseline="middle" className="nw-amp" fill="black">
                  {t("amp")}
                </text>
                <text x="50%" y="65%" textAnchor="middle" dominantBaseline="middle" className="nw-name" fill="black">
                  {b}
                </text>
              </mask>
            </defs>
            <rect width="100%" height="100%" className="nw-ground" mask={`url(#${maskId})`} />
          </svg>
          <p className="nw-date absolute inset-x-0 bottom-[9svh] text-center text-[15px] text-ink-2">
            {d.day} {d.month} {d.year}{t("comma")}{pick(w.city)}
          </p>
        </div>

        <div className="nw-copy absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-[10svh] text-center">
          {w.sample ? <span className="sample-badge mb-6">{t("sample")}</span> : null}
          <p className="display max-w-[22ch] pb-1 text-[clamp(30px,7.5vw,54px)] leading-[1.12] text-ink">{guestLine}</p>
          <p className="mt-3 max-w-[34ch] text-[18px] leading-relaxed text-ink-2">{t("heroInvite")}</p>
          <p className="mt-4 text-[15px] text-ink-2">
            {d.weekday}{t("comma")}{d.day} {d.month} {d.year}{t("comma")}{pick(w.city)}
          </p>
          <div className="mt-8">
            <Countdown target={w.mainISO} />
          </div>
        </div>
      </div>
    </header>
  );
}

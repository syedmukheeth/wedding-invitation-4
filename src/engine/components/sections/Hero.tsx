"use client";

import { useRef, type ReactNode } from "react";
import { dateParts } from "../../lib/dates";
import { gsap, MOTION, useGSAP } from "../../lib/gsap";
import { useLang } from "../../lib/i18n";
import type { ResolvedWedding } from "../../types";
import { Countdown } from "../Countdown";

/** Opening card: invocation, names, one invitation sentence with date and place, countdown. */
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
  const { t, pick, lang } = useLang();
  const d = dateParts(w.weddingDate, lang);
  const avif = w.heroImage.src.replace(/\.(webp|jpg|jpeg|png)$/, ".avif");

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add(MOTION, (ctx) => {
        const { reduce } = ctx.conditions as { reduce: boolean };
        const items = q("[data-hero]");
        if (reduce) {
          gsap.set(items, { autoAlpha: 1 });
          return;
        }
        if (!revealed) {
          gsap.set(items, { autoAlpha: 0 });
          return;
        }
        const tl = gsap.timeline({ defaults: { ease: "expo.out", duration: 1.4 } });
        tl.fromTo(q(".hero-img"), { scale: 1.12 }, { scale: 1, duration: 2.8, ease: "power2.out" }, 0)
          .fromTo(q('[data-hero="a"]'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0 }, 0.15)
          .fromTo(
            q('[data-hero="b"]'),
            { autoAlpha: 0, y: 36, filter: "blur(10px)" },
            { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1.8 },
            0.3,
          )
          .fromTo(q('[data-hero="c"]'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, stagger: 0.12 }, 0.9);
      });
      return () => mm.revert();
    },
    { dependencies: [revealed], scope: root, revertOnUpdate: true },
  );

  // Scrolling away: the palace drifts closer and the names settle back, like a slow push-in.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.animate, () => {
        const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(".hero-bg", { scale: 1.14, yPercent: 8, ease: "none", scrollTrigger: st });
        gsap.to(".hero-title", { scale: 0.86, ease: "none", scrollTrigger: st });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <header
      ref={root}
      className="hero relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 pb-20 pt-16 text-center"
    >
      <div className="hero-bg absolute inset-0 -z-10" aria-hidden>
        <picture>
          <source srcSet={avif} type="image/avif" />
          <img
            src={w.heroImage.src}
            alt=""
            className="hero-img h-full w-full object-cover"
            style={{ objectPosition: w.heroImage.focus }}
            decoding="async"
          />
        </picture>
        <div className="hero-shade absolute inset-0" />
      </div>

      {w.sample ? (
        <span data-hero="c" className="sample-badge absolute end-4 top-4">
          {t("sample")}
        </span>
      ) : null}

      {w.invocation ? (
        <p data-hero="a" className="font-local text-[16px] text-gold-2">
          {w.invocation.line}
        </p>
      ) : null}

      <h1 data-hero="b" className="hero-title mt-7 pb-2 font-display italic leading-[1.1]">
        <span className="foil block text-[clamp(60px,16vw,132px)]">{pick(w.couple.a.short)}</span>
        <span className="my-1 block font-caps text-[14px] not-italic tracking-[0.2em] text-gold">{t("amp")}</span>
        <span className="foil block text-[clamp(60px,16vw,132px)]">{pick(w.couple.b.short)}</span>
      </h1>

      <p data-hero="c" className="mx-auto mt-6 max-w-[32ch] text-[19px] leading-relaxed text-ink">
        <span className="text-gold-2">{guestLine}</span>, {t("heroInvite")}
        <span className="mt-3 block font-caps text-[13px] not-italic tracking-[0.1em] text-ink-2">
          {d.weekday}, {d.day} {d.month} {d.year}, {pick(w.city)}
        </span>
      </p>

      <div data-hero="c" className="mt-10">
        <Countdown target={w.mainISO} />
      </div>
    </header>
  );
}

"use client";

import { useRef } from "react";
import { Countdown } from "@/engine/components/Countdown";
import type { HeroProps } from "@/engine/components/overrides";
import { dateParts, formatTime } from "@/engine/lib/dates";
import { gsap, MOTION, useGSAP } from "@/engine/lib/gsap";
import { useLang } from "@/engine/lib/i18n";
import { Divider, Muggu } from "./ornaments";

/** A printed subhalekha: a Kanjeevaram temple border, the muggu drawing itself behind the names in kumkum. */
/** The invite sentence follows the guest's name after a comma, so it starts in lower case (scripts without case are unchanged). */
const afterName = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export function Hero({ wedding: w, guestLine, revealed }: HeroProps) {
  const root = useRef<HTMLElement>(null);
  const { t, pick, lang } = useLang();
  const main = w.events.find((e) => e.dayOffset === 0 && e.highlight) ?? w.events.find((e) => e.dayOffset === 0);
  const d = dateParts(w.weddingDate, lang);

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
        gsap
          .timeline({ defaults: { ease: "expo.out", duration: 1.3 } })
          .fromTo(q('[data-hero="a"]'), { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, stagger: 0.1 }, 0.1)
          .fromTo(q('[data-hero="muggu"]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.2)
          .fromTo(q(".muggu .draw"), { drawSVG: "0%" }, { drawSVG: "100%", duration: 2.6, ease: "power2.inOut", stagger: 0.02 }, 0.2)
          .fromTo(q('[data-hero="b"]'), { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 1.6 }, 0.45)
          .fromTo(q('[data-hero="c"]'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, stagger: 0.1 }, 1.0);
      });
      return () => mm.revert();
    },
    { dependencies: [revealed], scope: root, revertOnUpdate: true },
  );

  // On phones the content starts below the toran and the sample badge, so the badge never sits on the invocation.
  return (
    <header ref={root} className="hero relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 pb-20 pt-[calc(min(150vw,860px)/8+66px)] text-center md:pt-36">
      <div className="paper-world absolute inset-0 -z-20" aria-hidden />
      <div className="pasupu -bottom-[60px] -left-[70px] -z-10" aria-hidden />
      <div className="pasupu -bottom-[80px] -right-[60px] -z-10 rotate-[130deg]" aria-hidden />
      <div className="temple-border pointer-events-none absolute inset-x-0 top-0" aria-hidden />
      <div className="temple-border temple-border-flip pointer-events-none absolute inset-x-0 bottom-0" aria-hidden />
      <Divider className="pointer-events-none absolute left-1/2 top-[14px] w-[min(150vw,860px)] -translate-x-1/2 text-ink" />

      {w.sample ? (
        <span data-hero="c" className="sample-badge absolute end-4 top-[calc(min(150vw,860px)/8+26px)]">
          {t("sample")}
        </span>
      ) : null}

      {w.invocation ? (
        <p data-hero="a" lang="te" className="text-[clamp(17px,4.6vw,21px)] text-gold-2">
          {w.invocation.line}
        </p>
      ) : null}

      <div className="relative my-10 grid place-items-center">
        <div data-hero="muggu" className="pointer-events-none absolute left-1/2 top-1/2 -z-10 w-[min(100vw,560px)] -translate-x-1/2 -translate-y-1/2">
          <Muggu className="muggu w-full text-gold/25" />
        </div>
        <h1 data-hero="b" className="font-display leading-[1.3] text-ink">
          <span className="block text-[clamp(16px,4vw,19px)] text-ink-2">{lang === "te" ? "చి." : "Chi."}</span>
          <span className="foil block text-[clamp(52px,14vw,104px)]">{pick(w.couple.a.short)}</span>
          <span className="my-2 flex justify-center text-ink" aria-hidden>
            <svg viewBox="0 0 10 10" className="h-3.5 w-3.5">
              <path d="M5 0 6.2 3.8 10 5 6.2 6.2 5 10 3.8 6.2 0 5 3.8 3.8Z" fill="currentColor" />
            </svg>
          </span>
          <span className="block text-[clamp(16px,4vw,19px)] text-ink-2">{lang === "te" ? "చి. ల. సౌ." : "Chi. La. Sau."}</span>
          <span className="foil block text-[clamp(52px,14vw,104px)]">{pick(w.couple.b.short)}</span>
        </h1>
      </div>

      <p data-hero="c" className="mx-auto max-w-[34ch] text-[18px] leading-relaxed text-ink-2">
        <span className="text-ink">{guestLine}</span>, {afterName(t("heroInvite"))}
      </p>
      {main?.highlight ? (
        <p data-hero="c" className="mt-4 text-balance text-[17px] text-gold-2">
          {/* Date and time each stay on one line, so "AM" never wraps on its own. */}
          {pick(main.highlight.label)}: {d.weekday}, <span className="whitespace-nowrap">{d.day} {d.month} {d.year},</span>{" "}
          <span className="whitespace-nowrap">{formatTime(main.highlight.time, lang)}</span>
        </p>
      ) : null}
      <p data-hero="c" className="mt-1 text-[16px] text-ink-2">
        {pick(w.city)}
      </p>
      <div data-hero="c" className="mt-9">
        <Countdown target={w.mainISO} />
      </div>
    </header>
  );
}

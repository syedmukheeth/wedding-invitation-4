"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "../../lib/gsap";
import { useLang } from "../../lib/i18n";
import type { ResolvedWedding } from "../../types";
import { ScrollClip } from "../ScrollClip";

/**
 * The first words of the wedding: the invocation (or a verse), alone on screen over lamplight.
 * The stage stays while the line rises out of a mask; then the page scrolls on.
 */
export function Prelude({ wedding: w }: { wedding: ResolvedWedding }) {
  const root = useRef<HTMLElement>(null);
  const { pick } = useLang();
  const line = w.prelude ? pick(w.prelude.line) : w.invocation?.line;
  const sub = w.prelude ? pick(w.prelude.sub) : w.invocation?.sub;
  const local = !w.prelude;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.animate, () => {
        const st = { trigger: root.current, start: "top 75%", end: "center center", scrub: true };
        gsap.fromTo(".prelude-line", { clipPath: "inset(0% 0% 100% 0%)", y: 30 }, { clipPath: "inset(0% 0% 0% 0%)", y: 0, ease: "none", scrollTrigger: st });
        gsap.fromTo(".prelude-sub", { autoAlpha: 0 }, { autoAlpha: 1, ease: "none", scrollTrigger: { ...st, start: "top 30%", end: "center 40%" } });
        gsap.fromTo(".prelude .clip", { scale: 1.2, opacity: 0.25 }, { scale: 1, opacity: 0.75, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: true } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  if (!line) return null;

  return (
    <section ref={root} className="prelude relative h-[170svh]" aria-label={line}>
      <div className="sticky top-0 flex h-svh items-center justify-center overflow-hidden px-6 text-center">
        <ScrollClip clip={w.preludeClip} />
        <div className="prelude-shade absolute inset-0" aria-hidden />
        <div className="relative max-w-3xl">
          <p className={`prelude-line pb-2 text-gold-2 ${local ? "font-local text-[clamp(30px,8vw,64px)] leading-[1.35]" : "font-display text-[clamp(30px,7vw,58px)] italic leading-[1.2]"}`}>
            {line}
          </p>
          {sub ? (
            <p className={`prelude-sub mx-auto mt-6 max-w-[40ch] text-ink-2 ${local ? "font-local text-[19px] leading-[1.9]" : "text-[19px] leading-relaxed"}`}>
              {sub}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

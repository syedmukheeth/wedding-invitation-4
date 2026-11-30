"use client";

import type { RefObject } from "react";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "../lib/gsap";

/**
 * Fade-up every `[data-reveal]` inside `scope` as it scrolls into view.
 * Reduced motion: nothing is hidden, so content simply appears.
 */
export function useReveals(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      // Sections with nothing to show render null; skip them quietly.
      const root = scope.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION.animate, () => {
        const els = gsap.utils.toArray<HTMLElement>("[data-reveal]", root);
        if (!els.length) return;
        gsap.set(els, { autoAlpha: 0, y: 28 });
        ScrollTrigger.batch(els, {
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.09, ease: "expo.out", overwrite: true }),
        });
      });
      return () => mm.revert();
    },
    { scope },
  );
}

"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

// Register once on the client. GSAP de-dupes repeat registrations (HMR-safe).
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 0.9 });
  // Phones resize the viewport when the address bar shows or hides; refreshing then makes pinned scenes jump.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/** Motion queries shared by every animated component (reduced motion is a real branch). */
export const MOTION = {
  animate: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
} as const;

export { gsap, ScrollTrigger, DrawSVGPlugin, useGSAP };

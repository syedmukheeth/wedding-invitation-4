"use client";

import Lenis from "lenis";
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "../lib/gsap";

interface ScrollLock {
  lock: () => void;
  unlock: () => void;
}

const ScrollLockContext = createContext<ScrollLock>({ lock: () => {}, unlock: () => {} });

/**
 * Lenis smooth wheel scrolling on desktop (native touch scrolling on phones),
 * driven by GSAP's ticker so Lenis and ScrollTrigger share one rAF loop.
 * The page starts locked behind the intro gate; the gate calls `unlock()`.
 */
export function LenisProvider({ children }: { children: ReactNode }) {
  const lenis = useRef<Lenis | null>(null);
  const locked = useRef(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const instance = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false });
    lenis.current = instance;
    if (locked.current) instance.stop();
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      lenis.current = null;
    };
  }, []);

  const api = useMemo<ScrollLock>(
    () => ({
      lock() {
        locked.current = true;
        lenis.current?.stop();
        document.documentElement.classList.add("scroll-locked");
      },
      unlock() {
        locked.current = false;
        document.documentElement.classList.remove("scroll-locked");
        lenis.current?.start();
      },
    }),
    [],
  );

  return <ScrollLockContext.Provider value={api}>{children}</ScrollLockContext.Provider>;
}

export const useScrollLock = () => useContext(ScrollLockContext);

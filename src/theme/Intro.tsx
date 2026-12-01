"use client";

import { useRef, type ReactNode } from "react";
import { preload } from "react-dom";
import { formatDate } from "@/engine/lib/dates";
import { gsap, useGSAP } from "@/engine/lib/gsap";
import { useLang } from "@/engine/lib/i18n";
import type { ResolvedWedding } from "@/engine/types";

export interface IntroProps {
  wedding: ResolvedWedding;
  guestLine: ReactNode;
  onOpenStart: () => void;
  onBurst: (x: number, y: number) => void;
  onReveal: () => void;
  onDone: () => void;
}

/**
 * Kalyanam intro: the thera. At a Telugu wedding a cloth is held up between the bride and
 * groom until the muhurtham, then lowered so they see each other. Here a real red silk with
 * a gold zari border fills the screen; tap and it is lowered, revealing the subhalekha.
 */
export function Intro({ wedding: w, guestLine, onOpenStart, onBurst, onReveal, onDone }: IntroProps) {
  const root = useRef<HTMLDivElement>(null);
  const opening = useRef(false);
  const { t, pick, lang } = useLang();
  const { contextSafe } = useGSAP({ scope: root });

  preload("/photos/silk.avif", { as: "image", type: "image/avif", fetchPriority: "high" });

  // contextSafe only wraps the handler; the refs are read when the gate is opened, not during render.
  // eslint-disable-next-line react-hooks/refs
  const open = contextSafe(() => {
    const el = root.current;
    if (!el || opening.current) return;
    opening.current = true;
    onOpenStart();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onReveal();
      gsap.to(el, { autoAlpha: 0, duration: 0.5, onComplete: onDone });
      return;
    }

    // The cloth is lifted a touch, then lowered: it falls away below the screen.
    const tl = gsap.timeline({ onComplete: onDone });
    tl.to([".gate-ui", ".gate-cta"], { autoAlpha: 0, y: 8, duration: 0.35, ease: "power2.in" }, 0)
      .to(".thera", { yPercent: -3, duration: 0.3, ease: "power2.out" }, 0.1)
      .call(onReveal, [], 0.4)
      .to(".thera", { yPercent: 106, rotation: 1.5, duration: 1.15, ease: "power3.in" }, 0.4)
      .call(() => onBurst(window.innerWidth / 2, window.innerHeight * 0.2), [], 0.95)
      .set(el, { autoAlpha: 0 }, 1.6);
  });

  const names = `${pick(w.couple.a.short)} ${t("amp")} ${pick(w.couple.b.short)}`;

  return (
    <div ref={root} className="gate fixed inset-0 z-[60] overflow-hidden" style={{ touchAction: "none" }}>
      <div className="thera absolute inset-0" aria-hidden>
        <div className="thera-shade absolute inset-0" />
      </div>
      <button type="button" onClick={open} className="gate-hit absolute inset-0 grid place-items-center px-7 text-center" aria-label={`${t("openInvite")}: ${names}`}>
        <span className="gate-ui block">
          <span lang="te" className="block font-local text-[clamp(30px,8vw,40px)] text-[#fbe9c6]">
            శుభలేఖ
          </span>
          <span className="mt-6 block text-[19px] text-[#fff6e4]">{guestLine}</span>
          <span className="mt-1 block text-[16px] text-[#f1dcbd]">{t("invitedTo")}</span>
          <span className="mt-5 block font-display text-[clamp(44px,12vw,64px)] leading-[1.2] text-[#fff6e4]">{pick(w.couple.a.short)}</span>
          <span className="block text-[18px] text-[#fbe9c6]">{t("amp")}</span>
          <span className="block font-display text-[clamp(44px,12vw,64px)] leading-[1.2] text-[#fff6e4]">{pick(w.couple.b.short)}</span>
          <span className="mt-6 block text-[16px] text-[#f1dcbd]">
            {formatDate(w.weddingDate, lang, { weekday: true })}
            <br />
            {pick(w.city)}
          </span>
        </span>
      </button>
      <span className="gate-cta pointer-events-none absolute bottom-[8svh] left-1/2 -translate-x-1/2">
        <span className="cta-pill">
          {lang === "te" ? "తెర దించండి" : "Lower the thera"}
          <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
            <path d="M6 1.5v9M2 6.5l4 4 4-4" />
          </svg>
        </span>
      </span>
    </div>
  );
}

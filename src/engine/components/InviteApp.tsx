"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Intro, overrides, SignatureScene, theme } from "@/theme";
import { AudioProvider, useAudio } from "../lib/audio";
import { ScrollTrigger } from "../lib/gsap";
import { LangProvider, useLang } from "../lib/i18n";
import { fill, useVisitor, VisitorProvider, type Visitor } from "../lib/visitor";
import type { ResolvedWedding } from "../types";
import { FloatingControls } from "./FloatingControls";
import { FxProvider } from "./Fx";
import { LenisProvider, useScrollLock } from "./LenisProvider";
import { PetalCanvas, type PetalHandle } from "./PetalCanvas";
import { Chapters } from "./sections/Chapters";
import { Families } from "./sections/Families";
import { Footer } from "./sections/Footer";
import { Hero } from "./sections/Hero";
import { Info } from "./sections/Info";
import { Prelude } from "./sections/Prelude";
import { Rsvp } from "./sections/Rsvp";
import { StudioFooter } from "./StudioFooter";

const HeroSection = overrides.Hero ?? Hero;

/**
 * The wedding website, played like a film as you scroll:
 * gate, names, the invocation, the families, the wedding day by day (with the signature
 * ritual inside its function), getting there, the reply, the sign-off, the studio band.
 */
export function InviteApp({ wedding, visitor }: { wedding: ResolvedWedding; visitor: Visitor }) {
  return (
    <LangProvider languages={wedding.languages}>
      <AudioProvider src={wedding.music?.src}>
        <VisitorProvider visitor={visitor}>
          <LenisProvider>
            <Invite wedding={wedding} />
          </LenisProvider>
        </VisitorProvider>
      </AudioProvider>
    </LangProvider>
  );
}

function Invite({ wedding }: { wedding: ResolvedWedding }) {
  const { t, lang, dir } = useLang();
  const v = useVisitor();
  const { start: startMusic } = useAudio();
  const { unlock } = useScrollLock();
  const petals = useRef<PetalHandle>(null);
  const [revealed, setRevealed] = useState(false);
  const [gateGone, setGateGone] = useState(false);

  // Only the functions on this guest's link.
  const events = useMemo(
    () => (v.events ? wedding.events.filter((e) => v.events?.includes(e.id)) : wedding.events),
    [wedding.events, v.events],
  );

  const name = v.name ? (v.family ? fill(t("andFamily"), { name: v.name }) : v.name) : t("defaultGuest");
  const guestLine = (
    <span className="guest-line">
      {t("dear")} {name}
    </span>
  );

  const onOpenStart = useCallback(() => startMusic(), [startMusic]);
  const onBurst = useCallback((x: number, y: number) => petals.current?.burst({ x, y, count: 50 }), []);
  const onReveal = useCallback(() => {
    window.scrollTo(0, 0);
    unlock();
    setRevealed(true);
  }, [unlock]);
  const onDone = useCallback(() => {
    setGateGone(true);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  // Scrolling (wheel or a swipe up) on the gate opens it, the same as a tap.
  useEffect(() => {
    if (gateGone) return;
    let y0: number | null = null;
    const open = () => document.querySelector<HTMLButtonElement>(".gate-hit")?.click();
    const wheel = (e: WheelEvent) => {
      if (e.deltaY > 6) open();
    };
    const start = (e: TouchEvent) => {
      y0 = e.touches[0]?.clientY ?? null;
    };
    const move = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY;
      if (y0 !== null && y !== undefined && y0 - y > 28) {
        y0 = null;
        open();
      }
    };
    const key = (e: KeyboardEvent) => {
      if (["ArrowDown", "PageDown", " "].includes(e.key)) open();
    };
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchmove", move, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("keydown", key);
    };
  }, [gateGone]);

  return (
    <FxProvider petals={petals}>
      <div className="invite-root" data-lang={lang} lang={lang} dir={dir}>
        {gateGone ? null : (
          <Intro
            wedding={wedding}
            guestLine={guestLine}
            onOpenStart={onOpenStart}
            onBurst={onBurst}
            onReveal={onReveal}
            onDone={onDone}
          />
        )}
        <main inert={!revealed}>
          <HeroSection wedding={wedding} guestLine={guestLine} revealed={revealed} />
          <Prelude wedding={wedding} />
          <Families wedding={wedding} />
          <Chapters wedding={wedding} events={events} signature={<SignatureScene wedding={wedding} />} />
          <Info wedding={wedding} />
          {wedding.rsvp.enabled ? <Rsvp wedding={wedding} events={events} /> : null}
          <Footer wedding={wedding} />
        </main>
        <StudioFooter />
        <FloatingControls wedding={wedding} visible={revealed} />
        <PetalCanvas ref={petals} colors={[...theme.petalColors]} />
      </div>
    </FxProvider>
  );
}

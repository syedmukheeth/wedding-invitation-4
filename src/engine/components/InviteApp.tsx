"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { Intro, overrides, SignatureScene, theme } from "@/theme";
import { AudioProvider, useAudio } from "../lib/audio";
import { ScrollTrigger } from "../lib/gsap";
import { LangProvider, useLang } from "../lib/i18n";
import type { ResolvedWedding } from "../types";
import { FloatingControls } from "./FloatingControls";
import { FxProvider } from "./Fx";
import { LenisProvider, useScrollLock } from "./LenisProvider";
import { PetalCanvas, type PetalHandle } from "./PetalCanvas";
import { Couple } from "./sections/Couple";
import { Events } from "./sections/Events";
import { Families } from "./sections/Families";
import { Footer } from "./sections/Footer";
import { Gallery } from "./sections/Gallery";
import { Hero } from "./sections/Hero";
import { Info } from "./sections/Info";
import { Rsvp } from "./sections/Rsvp";

const HeroSection = overrides.Hero ?? Hero;
const FamiliesSection = overrides.Families ?? Families;
const CoupleSection = overrides.Couple ?? Couple;
const EventsSection = overrides.Events ?? Events;
const GallerySection = overrides.Gallery ?? Gallery;
const InfoSection = overrides.Info ?? Info;
const RsvpSection = overrides.Rsvp ?? Rsvp;
const FooterSection = overrides.Footer ?? Footer;

export function InviteApp({ wedding, guestLine }: { wedding: ResolvedWedding; guestLine: ReactNode }) {
  return (
    <LangProvider languages={wedding.languages}>
      <AudioProvider src={wedding.music?.src}>
        <LenisProvider>
          <Invite wedding={wedding} guestLine={guestLine} />
        </LenisProvider>
      </AudioProvider>
    </LangProvider>
  );
}

function Invite({ wedding, guestLine }: { wedding: ResolvedWedding; guestLine: ReactNode }) {
  const { lang, dir } = useLang();
  const { start: startMusic } = useAudio();
  const { unlock } = useScrollLock();
  const petals = useRef<PetalHandle>(null);
  const [revealed, setRevealed] = useState(false);
  const [gateGone, setGateGone] = useState(false);

  const onOpenStart = useCallback(() => startMusic(), [startMusic]);
  const onBurst = useCallback((x: number, y: number) => petals.current?.burst({ x, y, count: 80 }), []);
  const onReveal = useCallback(() => {
    window.scrollTo(0, 0);
    unlock();
    setRevealed(true);
  }, [unlock]);
  const onDone = useCallback(() => {
    setGateGone(true);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  const signature = <SignatureScene wedding={wedding} />;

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
          {overrides.signatureFirst ? signature : null}
          <FamiliesSection wedding={wedding} />
          <CoupleSection wedding={wedding} />
          {overrides.signatureFirst ? null : signature}
          <EventsSection wedding={wedding} />
          <GallerySection wedding={wedding} />
          <InfoSection wedding={wedding} />
          {wedding.rsvp.enabled ? <RsvpSection wedding={wedding} /> : null}
          <FooterSection wedding={wedding} />
        </main>
        <FloatingControls wedding={wedding} visible={revealed} />
        <PetalCanvas ref={petals} colors={[...theme.petalColors]} />
      </div>
    </FxProvider>
  );
}

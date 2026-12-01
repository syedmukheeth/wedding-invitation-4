"use client";

import Image from "next/image";
import { useRef, type MouseEvent } from "react";
import { usePetalsRef } from "@/engine/components/Fx";
import { formatTime } from "@/engine/lib/dates";
import { gsap, MOTION, useGSAP } from "@/engine/lib/gsap";
import { useLang } from "@/engine/lib/i18n";
import type { ResolvedWedding } from "@/engine/types";

/** A turmeric thread with three knots, drawn on as you scroll. */
const THREAD =
  "M20 60 C80 20 120 100 170 60 c12 -10 26 -10 30 2 c4 14 -22 16 -18 0 C190 40 230 40 250 60 c12 -10 26 -10 30 2 c4 14 -22 16 -18 0 C270 40 310 40 330 60 c12 -10 26 -10 30 2 c4 14 -22 16 -18 0 C350 40 380 70 400 60";

/**
 * Sumuhurtham, in three beats on a real Pochampally ikat with pearls:
 * Jeelakarra Bellam, the three knots, then talambralu. The last beat is play: the guest
 * throws turmeric rice and pearls (tap anywhere, or the button for keyboards).
 */
export function SignatureScene({ wedding: w }: { wedding: ResolvedWedding }) {
  const root = useRef<HTMLElement>(null);
  const showered = useRef(false);
  const petals = usePetalsRef();
  const { lang } = useLang();
  const L = (en: string, te: string) => (lang === "te" ? te : en);
  const main = w.events.find((e) => e.highlight);

  const shower = (x: number, y: number, count = 44) => petals?.current?.burst({ x, y, count, scale: 0.5 });

  /** Both sides throw at once, the way the couple does. */
  const exchange = () => {
    const { innerWidth: vw, innerHeight: vh } = window;
    shower(vw * 0.22, vh * 0.72, 40);
    shower(vw * 0.78, vh * 0.72, 40);
  };

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add(MOTION.animate, () => {
        const beats = q(".tb-beat");
        gsap.set(beats, { autoAlpha: 0, y: 22 });
        gsap.set(q(".thread"), { drawSVG: "0%" });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: q(".tb-pin")[0],
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 3.4)}`,
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.to(beats[0], { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" }, 0.1)
          .to(beats[0], { autoAlpha: 0, y: -22, duration: 0.3, ease: "power2.in" }, 0.9)
          .to(beats[1], { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" }, 1.2)
          .to(q(".thread"), { drawSVG: "100%", duration: 0.9 }, 1.3)
          .to(beats[1], { autoAlpha: 0, y: -22, duration: 0.3, ease: "power2.in" }, 2.3)
          .to(beats[2], { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" }, 2.6)
          .call(
            () => {
              if (showered.current) return;
              showered.current = true;
              exchange();
            },
            [],
            2.85,
          )
          .to({}, { duration: 0.6 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  /** Taps anywhere count only while the talambralu beat is on screen. */
  const onSectionClick = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("a, button")) return;
    const beat = root.current?.querySelectorAll<HTMLElement>(".tb-beat")[2];
    if (!beat || Number(gsap.getProperty(beat, "opacity")) < 0.5) return;
    shower(e.clientX, e.clientY);
  };

  return (
    <section ref={root} className="relative" aria-labelledby="muhurtham-title" onClick={onSectionClick}>
      <div className="tb-pin relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">
        <Image src="/photos/ikat-pearls.webp" alt="" fill sizes="100vw" className="object-cover" />
        <div className="tb-shade absolute inset-0" aria-hidden />

        <div className="relative z-10">
          <p className="text-[16px] text-jasmine-2">{L("The sumuhurtham", "సుముహూర్తం")}</p>
          <h2 id="muhurtham-title" className="mt-1 font-display text-[clamp(40px,10vw,64px)] leading-[1.2] text-jasmine">
            {main?.highlight ? formatTime(main.highlight.time, lang) : L("The muhurtham", "ముహూర్తం")}
          </h2>
        </div>

        <div className="tb-copy relative z-10 mt-8 w-full max-w-md text-jasmine">
          <div className="tb-beat">
            <p lang="te" className="font-local text-[clamp(30px,8vw,40px)] text-jasmine-2">
              జీలకర్ర బెల్లం
            </p>
            <p className="mt-2 text-[18px] leading-relaxed">
              {L(
                "At the exact muhurtham, the bride and groom place a paste of cumin and jaggery on each other’s head. This is the moment they are married.",
                "సుముహూర్త సమయాన వధూవరులు ఒకరి తలపై ఒకరు జీలకర్ర బెల్లం ఉంచుతారు. ఆ క్షణమే వివాహం.",
              )}
            </p>
          </div>
          <div className="tb-beat">
            <p lang="te" className="font-local text-[clamp(30px,8vw,40px)] text-jasmine-2">
              మాంగల్య ధారణ
            </p>
            <svg viewBox="0 0 420 110" className="mx-auto mt-1 w-full max-w-sm" aria-hidden>
              <path className="thread" d={THREAD} fill="none" stroke="var(--turmeric)" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <p className="mt-1 text-[18px] leading-relaxed">
              {L("The groom ties the mangalsutram with three knots.", "వరుడు మూడు ముళ్ళతో మంగళసూత్రం కడతాడు.")}
            </p>
          </div>
          <div className="tb-beat">
            <p lang="te" className="font-local text-[clamp(30px,8vw,40px)] text-jasmine-2">
              తలంబ్రాలు
            </p>
            <p className="mt-2 text-[18px] leading-relaxed">
              {L(
                "Then the fun part: they shower each other with turmeric rice and pearls. Tap anywhere to throw yours.",
                "తర్వాత సరదా ఘట్టం: ఒకరిపై ఒకరు ముత్యాల తలంబ్రాలు పోసుకుంటారు. మీరూ ఎక్కడైనా తాకి తలంబ్రాలు వేయండి.",
              )}
            </p>
            <button
              type="button"
              className="tb-throw"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                shower(r.left + r.width / 2, r.top, 56);
              }}
            >
              {L("Throw talambralu", "తలంబ్రాలు వేయండి")}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

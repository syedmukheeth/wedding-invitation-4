"use client";

/**
 * Plays the invite as stories, the way WhatsApp Status and Instagram do:
 * segmented bars on top, tap right for next, tap left for back, hold to pause.
 * A frame with `ms` advances on its own; `ms: null` waits for the guest (forms, buttons).
 * Large-text mode and reduced motion never advance on their own.
 * PC: the same stories in a phone-shaped frame over a blurred copy of the picture.
 * Shared by every design: keep identical across sites.
 */
import Image from "next/image";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { useLang } from "@/engine/lib/i18n";
import type { ImageAsset, Localized } from "@/engine/types";

export interface Frame {
  id: string;
  label: Localized;
  /** Time on screen before it moves on; null waits for a tap. */
  ms: number | null;
  /** Full-bleed picture behind the frame. */
  bg?: ImageAsset;
  /** "photo": picture with a dark scrim; "dark" and "paper": plain grounds. */
  tone?: "photo" | "dark" | "paper";
  node: ReactNode;
}

interface StoryState {
  index: number;
  next: () => void;
  back: () => void;
  go: (id: string) => void;
  restart: () => void;
  /** Stop auto-advance while the guest works on something (recording, typing). */
  hold: (on: boolean) => void;
}

const StoryContext = createContext<StoryState>({ index: 0, next: () => {}, back: () => {}, go: () => {}, restart: () => {}, hold: () => {} });
export const useStory = () => useContext(StoryContext);

const INTERACTIVE = "button, a, input, textarea, select, label, [data-interactive]";

export function StoryPlayer({
  frames,
  still,
  tools,
  onRestart,
}: {
  frames: Frame[];
  /** Large text or reduced motion: no auto-advance, no motion. */
  still: boolean;
  tools: ReactNode;
  onRestart: () => void;
}) {
  const { pick, dir } = useLang();
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const [busy, setBusy] = useState(false);
  const [hidden, setHidden] = useState(false);
  const pressTimer = useRef<number | undefined>(undefined);
  const wasHold = useRef(false);

  const last = frames.length - 1;
  const frame = frames[Math.min(index, last)];
  const next = useCallback(() => setIndex((i) => Math.min(i + 1, last)), [last]);
  const back = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);
  const go = useCallback((id: string) => setIndex(Math.max(0, frames.findIndex((f) => f.id === id))), [frames]);
  const restart = useCallback(() => {
    setIndex(0);
    onRestart();
  }, [onRestart]);

  // Pause while the tab is in the background.
  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  // Keys: arrows and space, mirrored for right-to-left languages.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest("input, textarea, select")) return;
      const fwd = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
      const bwd = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
      if (e.key === fwd || (e.key === " " && !el?.closest("button, a"))) {
        e.preventDefault();
        next();
      } else if (e.key === bwd) back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dir, next, back]);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest(INTERACTIVE)) return;
    wasHold.current = false;
    window.clearTimeout(pressTimer.current);
    pressTimer.current = window.setTimeout(() => {
      wasHold.current = true;
      setHeld(true);
    }, 220);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest(INTERACTIVE)) return;
    window.clearTimeout(pressTimer.current);
    if (wasHold.current) {
      setHeld(false);
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const forward = dir === "rtl" ? x < 0.7 : x > 0.3;
    if (forward) next();
    else back();
  };
  const onCancel = () => {
    window.clearTimeout(pressTimer.current);
    setHeld(false);
  };

  const timed = frame.ms !== null && !still;
  const paused = held || busy || hidden;
  const state = { index, next, back, go, restart, hold: setBusy };

  return (
    <StoryContext.Provider value={state}>
      <div className="story" data-held={held || undefined}>
        {frame.bg ? (
          <div className="backdrop" aria-hidden>
            <Image src={frame.bg.src} alt="" fill sizes="100vw" style={{ objectPosition: frame.bg.focus }} />
          </div>
        ) : null}

        <div className="phone" data-tone={frame.tone ?? (frame.bg ? "photo" : "dark")}>
          <div className="bars" aria-hidden>
            {frames.map((f, i) => (
              <span key={f.id} className={i < index ? "done" : i === index ? "now" : undefined}>
                {i === index && timed ? (
                  <i
                    key={`${f.id}-${index}`}
                    style={{ animationDuration: `${f.ms}ms`, animationPlayState: paused ? "paused" : "running" } as CSSProperties}
                    onAnimationEnd={next}
                  />
                ) : null}
              </span>
            ))}
          </div>
          <header className="top">{tools}</header>

          <div
            key={frame.id}
            className={`frame tone-${frame.tone ?? (frame.bg ? "photo" : "dark")}`}
            onPointerDown={onDown}
            onPointerUp={onUp}
            onPointerCancel={onCancel}
            onPointerLeave={onCancel}
            onContextMenu={(e) => e.preventDefault()}
            aria-roledescription="story"
            aria-label={`${index + 1} / ${frames.length}: ${pick(frame.label)}`}
          >
            {frame.bg ? (
              <div className="frame-bg" aria-hidden>
                <Image
                  src={frame.bg.src}
                  alt=""
                  fill
                  priority={index < 2}
                  sizes="(min-width: 768px) 480px, 100vw"
                  style={{ objectPosition: frame.bg.focus }}
                />
              </div>
            ) : null}
            <div className="frame-body">{frame.node}</div>
          </div>

          {/* Preload the next picture so the cut is instant. */}
          {frames[index + 1]?.bg ? (
            <div className="preload" aria-hidden>
              <Image src={frames[index + 1].bg!.src} alt="" width={10} height={10} sizes="(min-width: 768px) 480px, 100vw" />
            </div>
          ) : null}

          {!timed && index < last ? (
            <button type="button" className="next-cta" onClick={next} aria-label={pick(frames[index + 1].label)}>
              <span aria-hidden>{dir === "rtl" ? "‹" : "›"}</span>
            </button>
          ) : null}
        </div>

        <button type="button" className="side side-back" onClick={back} disabled={index === 0} aria-label="Back">
          <span aria-hidden>‹</span>
        </button>
        <button type="button" className="side side-next" onClick={next} disabled={index === last} aria-label="Next">
          <span aria-hidden>›</span>
        </button>
      </div>
    </StoryContext.Provider>
  );
}

"use client";

/**
 * Card-first invitation: an addressed envelope, then the card as four leaves.
 * Phone: one leaf at a time, swiped like a booklet. PC (1024px and up): two leaves side by side, an opened gatefold.
 * The culture lives in `@/card-site` (envelope, the card's own wording, the ritual page, palette).
 * Shared by every design: keep identical across sites.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { EnvelopeFront, InvitationLeaf, RitualLeaf } from "@/card-site/parts";
import { S } from "@/card-site/strings";
import { LangProvider, useLang } from "@/engine/lib/i18n";
import type { ResolvedWedding } from "@/engine/types";
import { ForYouLeaf, FunctionsLeaf } from "./shared-leaves";

type Stage = "closed" | "opening" | "open";

export function CardApp({ wedding, address }: { wedding: ResolvedWedding; address: ReactNode }) {
  return (
    <LangProvider languages={wedding.languages}>
      <Card w={wedding} address={address} />
    </LangProvider>
  );
}

const isWide = () => window.matchMedia("(min-width: 1024px)").matches;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Card({ w, address }: { w: ResolvedWedding; address: ReactNode }) {
  const { lang, languages, setLang, pick, dir } = useLang();
  const [stage, setStage] = useState<Stage>("closed");
  const [elder, setElder] = useState(false);
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  const open = () => {
    if (stage !== "closed") return;
    if (reduced()) return setStage("open");
    setStage("opening");
    window.setTimeout(() => setStage("open"), 1700);
  };

  const leaves = () => Array.from(track.current?.querySelectorAll<HTMLElement>(".pk-leaf") ?? []);

  const go = useCallback((i: number) => {
    const el = track.current;
    const list = Array.from(el?.querySelectorAll<HTMLElement>(".pk-leaf") ?? []);
    if (!el || !list.length) return;
    const idx = Math.max(0, Math.min(list.length - 1, i));
    const wide = isWide();
    const target = list[wide ? idx - (idx % 2) : idx];
    const left = target.offsetLeft - (wide ? (el.clientWidth - 2 * target.offsetWidth) / 2 : (el.clientWidth - target.offsetWidth) / 2);
    el.scrollTo({ left, behavior: reduced() ? "auto" : "smooth" });
  }, []);

  // Which leaf is in front: the one whose centre is nearest the middle of the track.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const mid = el.scrollLeft + el.clientWidth / 2;
        let best = 0;
        let dist = Infinity;
        leaves().forEach((leaf, i) => {
          const d = Math.abs(leaf.offsetLeft + leaf.offsetWidth / 2 - mid);
          if (d < dist) {
            dist = d;
            best = i;
          }
        });
        setActive(isWide() ? best - (best % 2) : best);
      });
    };
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [stage]);

  // Arrow keys turn the leaves on any device with a keyboard.
  useEffect(() => {
    if (stage !== "open") return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea")) return;
      const step = isWide() ? 2 : 1;
      if (e.key === "ArrowRight") go(active + step);
      if (e.key === "ArrowLeft") go(active - step);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, active, go]);

  const other = languages.find((l) => l !== lang);
  const leafContent = [<InvitationLeaf key="i" w={w} />, <FunctionsLeaf key="f" w={w} />, <RitualLeaf key="r" w={w} />, <ForYouLeaf key="y" w={w} />];

  return (
    <div className={`card-root${elder ? " elder" : ""}`} data-lang={lang} data-stage={stage}>
      {stage !== "open" ? (
        <div className="ev-stage">
          <button type="button" className="envelope" onClick={open} aria-label={pick(S.open)}>
            <EnvelopeFront w={w} address={address} />
          </button>
          <p className="ev-hint">{pick(S.open)}</p>
        </div>
      ) : null}

      <div className="card-stage" aria-hidden={stage === "closed" || undefined}>
        <header className="card-bar">
          <span className="card-mono">
            {pick(w.couple.a.short)} {pick(S.with)} {pick(w.couple.b.short)}
          </span>
          <span className="card-tools">
            {other ? (
              <button type="button" onClick={() => setLang(other)} lang={other}>
                {S.switchTo[other] ?? other.toUpperCase()}
              </button>
            ) : null}
            <button type="button" aria-pressed={elder} onClick={() => setElder((v) => !v)}>
              <span aria-hidden className="aa">
                Aa
              </span>{" "}
              {pick(S.largeText)}
            </button>
          </span>
        </header>

        {/* The track always scrolls left to right; each leaf reads in its own direction. */}
        <div className="leaf-track" ref={track} dir="ltr">
          {leafContent.map((content, i) => (
            <section key={i} className="pk-leaf" aria-label={pick(S.leaves[i])} dir={dir}>
              {content}
            </section>
          ))}
        </div>

        <nav className="leaf-tabs" aria-label={pick(S.turn)}>
          {S.leaves.map((label, i) => (
            <button
              key={label.en}
              type="button"
              onClick={() => go(i)}
              aria-current={active === i ? "page" : undefined}
              className={active === i ? "on" : i === active + 1 && active % 2 === 0 ? "on-wide" : undefined}
            >
              {pick(label)}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

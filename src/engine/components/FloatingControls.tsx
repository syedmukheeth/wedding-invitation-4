"use client";

import { useEffect, useRef, useState } from "react";
import { useAudio } from "../lib/audio";
import { formatDate } from "../lib/dates";
import { useLang } from "../lib/i18n";
import { LANG_LABEL } from "../lib/ui-strings";
import type { ResolvedWedding } from "../types";

export function FloatingControls({ wedding: w, visible }: { wedding: ResolvedWedding; visible: boolean }) {
  const { t, lang, languages, setLang } = useLang();
  const audio = useAudio();
  const nextLang = languages[(languages.indexOf(lang) + 1) % languages.length];

  // On a phone the buttons sit over the right edge of the text column. They step aside while the guest
  // reads on (scrolling down) and come back on any scroll up, like a browser toolbar.
  const [readingOn, setReadingOn] = useState(false);
  useEffect(() => {
    if (!visible) return;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 12) return;
      setReadingOn(y > last && y > window.innerHeight * 0.5);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [visible]);

  // They also stay away while the RSVP form or the studio links reach the bottom of the screen,
  // so they never cover a field or a link.
  const [covered, setCovered] = useState(false);
  useEffect(() => {
    if (!visible) return;
    const targets = document.querySelectorAll("#rsvp, .studio");
    if (!targets.length) return;
    const inView = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inView.add(e.target);
          else inView.delete(e.target);
        }
        setCovered(inView.size > 0);
      },
      { rootMargin: "-68% 0px 0px 0px" },
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [visible]);

  // Near the top nothing has scrolled the hero away yet, and on a short phone its last line (often the
  // countdown) sits where the buttons are. There they wait until no text is underneath. They come in once
  // the hero has settled, and the check runs again on scroll near the top and after a language change.
  const box = useRef<HTMLDivElement>(null);
  const settled = useRef(false);
  const [overText, setOverText] = useState(true);
  useEffect(() => {
    if (!visible) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const el = box.current;
      if (!el) return;
      setOverText(window.scrollY < window.innerHeight * 0.5 && coversText(el));
    };
    const soon = () => {
      if (settled.current && !frame) frame = requestAnimationFrame(check);
    };
    const first = window.setTimeout(
      () => {
        settled.current = true;
        check();
      },
      settled.current ? 300 : 2600,
    );
    window.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      window.clearTimeout(first);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
    };
  }, [visible, lang]);

  const shown = visible && !covered && !readingOn && !overText;

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}`;
    const title = `${w.couple.a.short.en} & ${w.couple.b.short.en}`;
    const text = `${title} · ${formatDate(w.weddingDate, "en")} · ${w.city.en}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        return; // user cancelled
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      ref={box}
      className={`fixed right-4 z-50 flex flex-col gap-3 transition-all duration-700 ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
      style={{ bottom: "max(18px, env(safe-area-inset-bottom))" }}
    >
      {audio.available ? (
        <button
          type="button"
          className="fab"
          onClick={audio.toggle}
          aria-pressed={audio.playing}
          aria-label={audio.playing ? t("pauseMusic") : t("playMusic")}
        >
          <span className={`eq ${audio.playing ? "eq-on" : ""}`} aria-hidden>
            <i />
            <i />
            <i />
            <i />
          </span>
        </button>
      ) : null}
      {languages.length > 1 ? (
        <button
          type="button"
          className="fab font-local text-[15px]"
          onClick={() => setLang(nextLang)}
          aria-label={`${t("language")}: ${LANG_LABEL[nextLang]}`}
        >
          {LANG_LABEL[nextLang]}
        </button>
      ) : null}
      <button type="button" className="fab" onClick={share} aria-label={t("share")}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <circle cx="18" cy="5" r="2.6" />
          <circle cx="6" cy="12" r="2.6" />
          <circle cx="18" cy="19" r="2.6" />
          <path d="M8.3 10.8l7.4-4.4M8.3 13.2l7.4 4.4" />
        </svg>
      </button>
    </div>
  );
}

/** True when visible text lies under the buttons' resting place. Only the elements under it are looked at. */
function coversText(fabs: HTMLElement): boolean {
  const rect = fabs.getBoundingClientRect();
  // Measure where the buttons rest, not where their show or hide slide has them right now.
  const slide = parseFloat(getComputedStyle(fabs).translate.split(" ")[1] ?? "") || 0;
  const top = rect.top - slide - 4;
  const bottom = rect.bottom - slide + 4;
  const left = rect.left - 4;
  const right = rect.right + 4;
  const looked = new Set<Element>();
  for (let y = top + 6; y < bottom; y += 10) {
    for (const x of [left + 6, (left + right) / 2, right - 6]) {
      for (const el of document.elementsFromPoint(x, y)) {
        if (looked.has(el) || fabs.contains(el)) continue;
        looked.add(el);
        if (!showing(el)) continue;
        for (const node of el.childNodes) {
          if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const r of range.getClientRects()) {
            if (r.left < right && r.right > left && r.top < bottom && r.bottom > top) return true;
          }
        }
      }
    }
  }
  return false;
}

function showing(el: Element): boolean {
  for (let e: Element | null = el; e && e !== document.body; e = e.parentElement) {
    if (getComputedStyle(e).opacity === "0") return false;
  }
  return true;
}

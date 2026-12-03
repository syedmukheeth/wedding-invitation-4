"use client";

import { useEffect, useState } from "react";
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
  const shown = visible && !covered && !readingOn;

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

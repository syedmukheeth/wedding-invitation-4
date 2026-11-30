"use client";

import Image from "next/image";
import { useRef } from "react";
import { EventIcon } from "@/theme";
import { useReveals } from "../../hooks/useReveals";
import { dateParts, formatTime, formatTimeRange, googleCalendarUrl } from "../../lib/dates";
import { gsap, MOTION, useGSAP } from "../../lib/gsap";
import { useLang } from "../../lib/i18n";
import type { ResolvedEvent, ResolvedWedding } from "../../types";
import { SectionHeading } from "../SectionHeading";

/** Apple devices get an .ics file (opens Calendar); everyone else gets Google Calendar. */
const prefersIcs = () => /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent);

export function Events({ wedding: w }: { wedding: ResolvedWedding }) {
  const root = useRef<HTMLElement>(null);
  const { t } = useLang();
  useReveals(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.animate, () => {
        gsap.fromTo(
          ".timeline-fill",
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 70%", end: "bottom 70%", scrub: 0.5 } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative px-5 py-24" aria-labelledby="events-title">
      <SectionHeading id="events-title" title={t("celebrations")} />
      <div className="timeline relative mx-auto mt-16 max-w-2xl">
        <div className="absolute bottom-10 start-[23px] top-6 w-px bg-gold/20" aria-hidden>
          <div className="timeline-fill h-full w-full origin-top bg-gold/70" />
        </div>
        <ol className="flex flex-col gap-10">
          {w.events.map((e) => (
            <EventCard key={e.id} e={e} w={w} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function EventCard({ e, w }: { e: ResolvedEvent; w: ResolvedWedding }) {
  const { t, pick, lang, languages } = useLang();
  const d = dateParts(e.date, lang);
  const other = languages.find((l) => l !== lang);
  const otherName = other ? e.name[other] : undefined;

  const addToCalendar = () => {
    if (prefersIcs()) window.location.href = `/api/ics?event=${encodeURIComponent(e.id)}`;
    else window.open(googleCalendarUrl(w, e), "_blank", "noopener,noreferrer");
  };

  return (
    <li data-reveal className="relative ps-[64px]">
      <span className="absolute start-0 top-0 grid h-12 w-12 place-items-center rounded-full border border-gold/50 bg-bg text-gold">
        <EventIcon name={e.icon} className="h-6 w-6" />
      </span>
      <article className="overflow-hidden rounded-2xl border border-gold/20 bg-bg-2">
        {e.image ? (
          <div className="relative aspect-[16/9] w-full">
            <Image
              src={e.image.src}
              alt={pick(e.image.alt)}
              fill
              sizes="(min-width: 768px) 600px, 88vw"
              className="object-cover"
              style={{ objectPosition: e.image.focus }}
            />
          </div>
        ) : null}
        <div className="p-6">
          <p className="text-[14px] text-ink-3">
            {d.weekday}, {d.day} {d.month}
          </p>
          <h3 className="mt-1 pb-1 font-display text-[34px] italic leading-[1.1] text-ink">{pick(e.name)}</h3>
          {otherName && otherName !== pick(e.name) ? (
            <p className="font-local text-[19px] text-gold" lang={other}>
              {otherName}
            </p>
          ) : null}
          <p className="mt-2 text-[18px] text-gold-2">{formatTimeRange(e.start, e.end, lang)}</p>
          {e.highlight ? (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold/50 px-3.5 py-1.5 text-[15px] text-gold-2">
              <svg viewBox="0 0 10 10" className="h-2.5 w-2.5" aria-hidden>
                <path d="M5 0 6.2 3.8 10 5 6.2 6.2 5 10 3.8 6.2 0 5 3.8 3.8Z" fill="currentColor" />
              </svg>
              {pick(e.highlight.label)}, {formatTime(e.highlight.time, lang)}
            </p>
          ) : null}
          <p className="mt-4 text-[19px] text-ink">{pick(e.venue.name)}</p>
          <p className="text-[15px] text-ink-3">{pick(e.venue.address)}</p>
          {e.dressCode ? (
            <p className="mt-4 flex items-center gap-2 text-[15px] text-ink-2">
              {e.swatch ? <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: e.swatch }} aria-hidden /> : null}
              {t("dressCode")}: {pick(e.dressCode)}
            </p>
          ) : null}
          {e.note ? <p className="mt-2 text-[15px] italic text-ink-3">{pick(e.note)}</p> : null}
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" className="btn-line" onClick={addToCalendar}>
              {t("addToCalendar")}
            </button>
            <a className="btn-line" href={e.venue.mapsUrl} target="_blank" rel="noopener noreferrer">
              {t("directions")}
            </a>
          </div>
        </div>
      </article>
    </li>
  );
}

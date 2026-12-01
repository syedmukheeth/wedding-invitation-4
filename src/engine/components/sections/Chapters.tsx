"use client";

import { Fragment, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useReveals } from "../../hooks/useReveals";
import { dateParts, formatTime, formatTimeRange, googleCalendarUrl, guestZone, timeInZone } from "../../lib/dates";
import { gsap, MOTION, useGSAP } from "../../lib/gsap";
import { useLang } from "../../lib/i18n";
import { fill } from "../../lib/visitor";
import type { ResolvedEvent, ResolvedWedding } from "../../types";
import { ScrollClip } from "../ScrollClip";
import { SectionHeading } from "../SectionHeading";

/** Apple devices get an .ics file (opens Calendar); everyone else gets Google Calendar. */
const prefersIcs = () => /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent);

const noSubscribe = () => () => {};

/** For guests abroad: the start time on their own clock, only after hydration and only when it differs. */
function useTheirTime(iso: string, venueZone: string) {
  return useSyncExternalStore(
    noSubscribe,
    () => {
      const zone = guestZone(venueZone);
      return zone ? timeInZone(iso, zone) : "";
    },
    () => "",
  );
}

/** Day 1, Day 2... counted over the functions this guest sees. */
function dayNumbers(events: ResolvedEvent[]) {
  const days = [...new Set(events.map((e) => e.date))].sort();
  return new Map(days.map((d, i) => [d, i + 1]));
}

/**
 * The wedding as a film, one chapter per function. Each chapter's footage opens from a framed
 * still to full screen as it arrives and stays put (sticky) while its details scroll up over it,
 * so text never moves while someone reads it. The signature ritual scene plays after its chapter.
 */
export function Chapters({ wedding: w, events, signature }: { wedding: ResolvedWedding; events: ResolvedEvent[]; signature: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const { t, pick, lang, dir } = useLang();
  const days = dayNumbers(events);
  const [active, setActive] = useState(-1);
  useReveals(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.animate, () => {
        const rtl = document.documentElement.dir === "rtl";
        gsap.utils.toArray<HTMLElement>(".chapter", root.current).forEach((ch, i) => {
          const media = ch.querySelector(".chapter-media");
          const title = ch.querySelector(".chapter-title");
          const shade = ch.querySelector(".chapter-shade");
          const body = ch.querySelector(".chapter-body");
          gsap.fromTo(
            media,
            { clipPath: "inset(10% 7% 18% 7% round 28px)", scale: 1.16 },
            {
              clipPath: "inset(0% 0% 0% 0% round 0px)",
              scale: 1,
              ease: "none",
              scrollTrigger: { trigger: ch, start: "top bottom", end: "top top", scrub: true },
            },
          );
          gsap.fromTo(
            title,
            { clipPath: rtl ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)", autoAlpha: 1 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: { trigger: ch, start: "top 70%", end: "top 15%", scrub: true },
            },
          );
          if (body) {
            gsap.fromTo(
              shade,
              { opacity: 0.25 },
              { opacity: 0.8, ease: "none", scrollTrigger: { trigger: body, start: "top bottom", end: "top 45%", scrub: true } },
            );
          }
          gsap.timeline({
            scrollTrigger: {
              trigger: ch,
              start: "top 15%",
              end: "bottom 60%",
              onToggle: (self) => {
                if (self.isActive) setActive(i);
                else setActive((a) => (a === i ? -1 : a));
              },
            },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [events.length, dir], revertOnUpdate: true },
  );

  if (!events.length) return null;
  const current = events[active];

  return (
    <section ref={root} className="chapters relative" aria-labelledby="chapters-title">
      <div className="px-6 pb-16 pt-24">
        <SectionHeading id="chapters-title" title={t("theWedding")} />
        <ol data-reveal className="itinerary mx-auto mt-12 max-w-xl">
          {[...days.entries()].map(([date, n]) => {
            const d = dateParts(date, lang);
            return (
              <li key={date} className="itinerary-row">
                <span className="font-caps text-[12px] tracking-[0.16em] text-gold">{fill(t("day"), { n })}</span>
                <span className="text-[15px] text-ink-3">
                  {d.weekday}, {d.day} {d.month}
                </span>
                <span className="itinerary-names font-display text-[22px] italic text-ink">
                  {events
                    .filter((e) => e.date === date)
                    .map((e) => pick(e.name))
                    .join(", ")}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <p className={`day-rail ${current ? "day-rail-on" : ""}`} aria-hidden>
        {current ? (
          <>
            <span className="font-caps tracking-[0.16em] text-gold">{fill(t("day"), { n: days.get(current.date) ?? 1 })}</span>
            <span className="text-ink-2">{pick(current.name)}</span>
          </>
        ) : null}
      </p>

      {events.map((e) => (
        <Fragment key={e.id}>
          <Chapter e={e} w={w} day={days.get(e.date) ?? 1} />
          {e.signature ? signature : null}
        </Fragment>
      ))}
    </section>
  );
}

function Chapter({ e, w, day }: { e: ResolvedEvent; w: ResolvedWedding; day: number }) {
  const { t, pick, lang, languages } = useLang();
  const d = dateParts(e.date, lang);
  const other = languages.find((l) => l !== lang);
  const otherName = other ? e.name[other] : undefined;
  const theirs = useTheirTime(e.startISO, w.timeZone);

  const addToCalendar = () => {
    if (prefersIcs()) window.location.href = `/api/ics?event=${encodeURIComponent(e.id)}`;
    else window.open(googleCalendarUrl(w, e), "_blank", "noopener,noreferrer");
  };

  return (
    <article className="chapter relative" id={`fn-${e.id}`} aria-labelledby={`fn-${e.id}-title`}>
      <div className="chapter-stage sticky top-0 h-svh overflow-hidden">
        <div className="chapter-media absolute inset-0">
          <ScrollClip clip={e.clip} image={e.image} />
        </div>
        <div className="chapter-shade absolute inset-0" />
        <div className="chapter-title absolute inset-x-0 bottom-0 px-6 pb-[14svh] md:px-14">
          <p className="font-caps text-[12px] tracking-[0.18em] text-gold-2">
            {fill(t("day"), { n: day })} <span className="mx-2 text-gold/60">|</span> {d.weekday}, {d.day} {d.month}
          </p>
          <h3 id={`fn-${e.id}-title`} className="mt-3 pb-2 font-display text-[clamp(58px,17vw,150px)] italic leading-[0.95] text-ink">
            {pick(e.name)}
          </h3>
          {otherName && otherName !== pick(e.name) ? (
            <p className="mt-1 font-local text-[clamp(22px,5.5vw,34px)] text-gold-2" lang={other}>
              {otherName}
            </p>
          ) : null}
          <p className="mt-3 text-[18px] text-ink-2">
            {formatTimeRange(e.start, e.end, lang)}, {pick(e.venue.name)}
          </p>
        </div>
      </div>

      <div className="chapter-body relative z-10 px-5 pb-[22svh] md:px-14">
        <div data-reveal className="chapter-card mx-auto max-w-2xl md:ms-0">
          {e.what ? (
            <div>
              <p className="font-caps text-[12px] tracking-[0.16em] text-gold">{t("whatHappens")}</p>
              <p className="mt-3 text-[20px] leading-relaxed text-ink">{pick(e.what)}</p>
            </div>
          ) : null}

          {e.steps?.length ? (
            <div className="mt-8">
              <p className="font-caps text-[12px] tracking-[0.16em] text-gold">{t("ceremonyOrder")}</p>
              <ol className="steps mt-4">
                {e.steps.map((s) => (
                  <li key={s.name.en} className="step">
                    <p className="flex flex-wrap items-baseline gap-x-3">
                      <span className="font-display text-[24px] italic leading-tight text-gold-2">{pick(s.name)}</span>
                      {s.time ? <span className="text-[15px] text-ink-3">{formatTime(s.time, lang)}</span> : null}
                    </p>
                    <p className="mt-1 text-[17px] leading-relaxed text-ink-2">{pick(s.what)}</p>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {e.yourPart ? (
            <div className="your-part mt-8">
              <p className="font-caps text-[12px] tracking-[0.16em] text-gold">{t("yourPart")}</p>
              <p className="mt-2 text-[18px] leading-relaxed text-ink">{pick(e.yourPart)}</p>
            </div>
          ) : null}

          <dl className="details mt-8">
            <div>
              <dt>{t("time")}</dt>
              <dd>
                {formatTimeRange(e.start, e.end, lang)}
                {e.highlight ? (
                  <span className="block text-gold-2">
                    {pick(e.highlight.label)}, {formatTime(e.highlight.time, lang)}
                  </span>
                ) : null}
                {theirs ? <span className="block text-[15px] text-ink-3">{fill(t("yourClock"), { time: theirs })}</span> : null}
              </dd>
            </div>
            <div>
              <dt>{t("venue")}</dt>
              <dd>
                {pick(e.venue.name)}
                <span className="block text-[15px] text-ink-3">{pick(e.venue.address)}</span>
              </dd>
            </div>
            {e.dressCode ? (
              <div>
                <dt>{t("dressCode")}</dt>
                <dd className="flex items-center gap-2.5">
                  {e.swatch ? <span className="swatch" style={{ background: e.swatch }} aria-hidden /> : null}
                  {pick(e.dressCode)}
                </dd>
              </div>
            ) : null}
          </dl>
          {e.note ? <p className="mt-5 text-[16px] italic text-ink-3">{pick(e.note)}</p> : null}

          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" className="btn-line" onClick={addToCalendar}>
              {t("addToCalendar")}
            </button>
            <a className="btn-line" href={e.venue.mapsUrl} target="_blank" rel="noopener noreferrer">
              {t("directions")}
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

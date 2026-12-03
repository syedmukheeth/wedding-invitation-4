"use client";

import { Fragment, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { dateParts, formatTime, formatTimeRange, googleCalendarUrl, guestZone, timeInZone } from "../../lib/dates";
import { gsap, MOTION, useGSAP } from "../../lib/gsap";
import { useLang } from "../../lib/i18n";
import { fill } from "../../lib/visitor";
import type { ResolvedEvent, ResolvedWedding } from "../../types";
import { ScrollClip } from "../ScrollClip";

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

/** Three ways a function can arrive, rotated so no two neighbours look alike. */
const LAYOUTS = ["full", "window", "split"] as const;
type Layout = (typeof LAYOUTS)[number];

/**
 * The wedding as a film. First the days slide past sideways, one panel per day. Then one
 * chapter per function, each arriving in its own way: full screen, through the culture's
 * arch, or side by side. Footage stays still while details scroll over it, so nothing
 * moves while someone reads. The signature ritual scene plays after its function.
 */
export function Chapters({ wedding: w, events, signature }: { wedding: ResolvedWedding; events: ResolvedEvent[]; signature: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const { t, pick, lang, dir } = useLang();
  const days = dayNumbers(events);
  const [active, setActive] = useState(-1);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.animate, () => {
        // From the language context: the provider sets <html dir> in an effect, after this layout effect runs.
        const rtl = dir === "rtl";
        const q = gsap.utils.selector(root);

        // Days: vertical scroll pans the strip sideways.
        const pin = q(".days-pin")[0] as HTMLElement | undefined;
        const track = q(".days-track")[0] as HTMLElement | undefined;
        if (pin && track) {
          const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
          const span = { trigger: pin, start: "top top", end: () => `+=${distance()}` };
          gsap.to(track, {
            x: () => (rtl ? distance() : -distance()),
            ease: "none",
            scrollTrigger: { ...span, pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true },
          });
          q(".day-num").forEach((n) =>
            gsap.fromTo(n, { yPercent: 16 }, { yPercent: -16, ease: "none", scrollTrigger: { ...span, scrub: true } }),
          );
        }

        gsap.utils.toArray<HTMLElement>(".chapter", root.current).forEach((ch, i) => {
          const layout = ch.dataset.layout as Layout;
          const media = ch.querySelector(".chapter-media");
          const title = ch.querySelector(".chapter-stage .chapter-title");
          const body = ch.querySelector(".chapter-body");
          const arrive = { trigger: ch, start: "top bottom", end: "top top", scrub: true };

          if (layout === "full") {
            gsap.fromTo(media, { clipPath: "inset(12% 9% 12% 9%)", scale: 1.2 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, ease: "none", scrollTrigger: arrive });
          } else if (layout === "window") {
            gsap.fromTo(
              ch.querySelector(".window-frame"),
              { scale: 0.5, yPercent: 8 },
              { scale: 1.14, yPercent: 0, ease: "none", scrollTrigger: { trigger: ch, start: "top 80%", end: "top -35%", scrub: true } },
            );
          } else {
            gsap.fromTo(media, { yPercent: 14, scale: 1.12 }, { yPercent: 0, scale: 1, ease: "none", scrollTrigger: arrive });
          }

          // The name cuts in line by line, like a title card.
          gsap.fromTo(
            ch.querySelectorAll(".title-line"),
            { yPercent: 110 },
            { yPercent: 0, ease: "none", stagger: 0.15, scrollTrigger: { trigger: ch, start: layout === "split" ? "top 40%" : "top 75%", end: layout === "split" ? "top -10%" : "top 20%", scrub: true } },
          );
          if (title && body) {
            gsap.to(title, { autoAlpha: 0.1, ease: "none", scrollTrigger: { trigger: body, start: "top 85%", end: "top 35%", scrub: true } });
          }
          gsap.timeline({
            scrollTrigger: {
              trigger: ch,
              start: "top 15%",
              end: "bottom 60%",
              onToggle: (self) => setActive((a) => (self.isActive ? i : a === i ? -1 : a)),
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
    <section ref={root} className="chapters relative" aria-label={t("theWedding")}>
      <div className="days-pin relative flex h-svh items-center overflow-hidden">
        <div className="days-track flex h-[74svh] items-stretch gap-5 px-[7vw] md:gap-8">
          <div className="day-intro flex w-[74vw] shrink-0 flex-col justify-end pb-2 md:w-[34vw]">
            <h2 className="display pb-2 text-[clamp(46px,11vw,104px)] leading-[1] text-ink">{t("theWedding")}</h2>
          </div>
          {[...days.entries()].map(([date, n]) => {
            const d = dateParts(date, lang);
            const fns = events.filter((e) => e.date === date);
            const lead = fns[0];
            const still = lead.clip?.poster ?? lead.image?.src;
            return (
              <a key={date} href={`#fn-${lead.id}`} className="day-panel group relative block w-[78vw] shrink-0 overflow-hidden md:w-[36vw]">
                {still ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={still} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" loading="lazy" />
                ) : null}
                <span className="day-shade absolute inset-0" aria-hidden />
                <span className="day-num display absolute end-5 top-0 leading-none" aria-hidden>
                  {n}
                </span>
                <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-6">
                  <span className="display text-[24px] text-white">{fill(t("day"), { n })}</span>
                  <span className="text-[15px] text-white/80">
                    {d.weekday}{t("comma")}{d.day} {d.month}
                  </span>
                  <span className="mt-3 flex flex-col">
                    {fns.map((e) => (
                      <span key={e.id} className="flex items-baseline justify-between gap-4 border-t border-white/25 py-2">
                        <span className="display text-[26px] leading-tight text-white">{pick(e.name)}</span>
                        <span className="shrink-0 text-[14px] text-white/80">{formatTime(e.start, lang)}</span>
                      </span>
                    ))}
                  </span>
                </span>
              </a>
            );
          })}
        </div>
      </div>

      <p className={`day-rail ${current ? "day-rail-on" : ""}`} aria-hidden>
        {current ? (
          <>
            <span className="display text-gold">{fill(t("day"), { n: days.get(current.date) ?? 1 })}</span>
            <span className="text-ink-2">{pick(current.name)}</span>
          </>
        ) : null}
      </p>

      {events.map((e, i) => (
        <Fragment key={e.id}>
          <Chapter e={e} w={w} day={days.get(e.date) ?? 1} layout={LAYOUTS[i % LAYOUTS.length]} />
          {e.signature ? signature : null}
        </Fragment>
      ))}
    </section>
  );
}

function Title({ e, day }: { e: ResolvedEvent; day: number }) {
  const { t, pick, lang, languages } = useLang();
  const d = dateParts(e.date, lang);
  const other = languages.find((l) => l !== lang);
  const otherName = other ? e.name[other] : undefined;
  // Long names (Pellikuthuru, Holy Matrimony) step down so one word never runs off a phone.
  const long = Math.max(...pick(e.name).split(" ").map((w) => w.length)) > 9;
  return (
    <>
      <p className="text-[15px] text-ink-2">
        <span className="display text-gold">{fill(t("day"), { n: day })}</span>
        <span className="mx-2 opacity-50">/</span>
        {d.weekday}{t("comma")}{d.day} {d.month}
      </p>
      <h3 id={`fn-${e.id}-title`} className={`display mt-2 leading-[0.95] text-ink ${long ? "text-[clamp(44px,13.5vw,150px)]" : "text-[clamp(60px,18vw,172px)]"}`}>
        <span className="block overflow-hidden pb-[0.1em]">
          <span className="title-line block">{pick(e.name)}</span>
        </span>
      </h3>
      {otherName && otherName !== pick(e.name) ? (
        <p className="overflow-hidden" lang={other}>
          <span className="title-line block font-local text-[clamp(24px,6vw,40px)] leading-[1.5] text-gold-2">{otherName}</span>
        </p>
      ) : null}
      <p className="mt-3 text-[17px] text-ink-2">
        {formatTimeRange(e.start, e.end, lang)}{t("comma")}{pick(e.venue.name)}
      </p>
    </>
  );
}

function Chapter({ e, w, day, layout }: { e: ResolvedEvent; w: ResolvedWedding; day: number; layout: Layout }) {
  const media = (
    <div className="chapter-media absolute inset-0">
      <ScrollClip clip={e.clip} image={e.image} />
    </div>
  );

  if (layout === "split") {
    return (
      <article className="chapter chapter-split relative" data-layout="split" id={`fn-${e.id}`} aria-labelledby={`fn-${e.id}-title`}>
        <div className="md:grid md:grid-cols-2">
          <div className="split-media sticky top-0 z-0 h-[56svh] overflow-hidden md:h-svh">
            <div className="split-frame absolute inset-0 overflow-hidden md:inset-[8svh_3vw]">{media}</div>
          </div>
          <div className="chapter-body relative z-10 bg-bg px-6 pb-[18svh] pt-10 md:px-12 md:pt-[22svh]">
            <div className="chapter-title">
              <Title e={e} day={day} />
            </div>
            <div className="mt-10">
              <Details e={e} w={w} />
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={`chapter chapter-${layout} relative`} data-layout={layout} id={`fn-${e.id}`} aria-labelledby={`fn-${e.id}-title`}>
      <div className="chapter-stage sticky top-0 h-svh overflow-hidden">
        {layout === "window" ? <div className="window-frame absolute inset-0">{media}</div> : media}
        <div className="chapter-shade absolute inset-0" />
        <div className="chapter-title absolute inset-x-0 bottom-0 px-6 pb-[11svh] md:px-14">
          <Title e={e} day={day} />
        </div>
      </div>
      <div className="chapter-body relative z-10 px-4 pb-[20svh] md:px-14">
        <div className="chapter-sheet mx-auto max-w-2xl md:me-0 md:ms-auto">
          <Details e={e} w={w} />
        </div>
      </div>
    </article>
  );
}

function Details({ e, w }: { e: ResolvedEvent; w: ResolvedWedding }) {
  const { t, pick, lang } = useLang();
  const theirs = useTheirTime(e.startISO, w.timeZone);

  const addToCalendar = () => {
    if (prefersIcs()) window.location.href = `/api/ics?event=${encodeURIComponent(e.id)}`;
    else window.open(googleCalendarUrl(w, e), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fn-details">
      {e.what ? <p className="display fn-lede">{pick(e.what)}</p> : null}

      {e.steps?.length ? (
        <div className="mt-10">
          <h4 className="display text-[22px] text-gold">{t("ceremonyOrder")}</h4>
          <ol className="steps mt-5">
            {e.steps.map((s) => (
              <li key={s.name.en} className="step">
                <span className="step-time text-[14px] text-ink-3">{s.time ? formatTime(s.time, lang) : ""}</span>
                <span>
                  <span className="display block text-[24px] leading-tight text-ink">{pick(s.name)}</span>
                  <span className="mt-1 block text-[16px] leading-relaxed text-ink-2">{pick(s.what)}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {e.yourPart ? (
        <aside className="for-you mt-10">
          <p className="display text-[20px] text-gold">{t("forYou")}</p>
          <p className="mt-2 text-[18px] leading-relaxed text-ink">{pick(e.yourPart)}</p>
        </aside>
      ) : null}

      <dl className="details mt-10">
        <div>
          <dt>{t("time")}</dt>
          <dd>
            {formatTimeRange(e.start, e.end, lang)}
            {e.highlight ? (
              <span className="block text-gold">
                {pick(e.highlight.label)}{t("comma")}{formatTime(e.highlight.time, lang)}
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
      {e.note ? <p className="mt-5 text-[16px] text-ink-3">{pick(e.note)}</p> : null}

      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" className="btn-line" onClick={addToCalendar}>
          {t("addToCalendar")}
        </button>
        <a className="btn-line" href={e.venue.mapsUrl} target="_blank" rel="noopener noreferrer">
          {t("directions")}
        </a>
      </div>
    </div>
  );
}

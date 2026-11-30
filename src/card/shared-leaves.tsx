"use client";

/**
 * Leaves every design shares: the function inserts and the "for you" page (reply, travel, hosts).
 * Shared by every design: keep identical across sites.
 */
import Image from "next/image";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { S } from "@/card-site/strings";
import { formatDate, formatTime, formatTimeRange, googleCalendarUrl } from "@/engine/lib/dates";
import { useLang } from "@/engine/lib/i18n";
import type { Lang, ResolvedEvent, ResolvedWedding } from "@/engine/types";

/** Day and month in the reader's language, with Western digits (what Indian cards print). */
const LOCALE: Record<Lang, string> = { en: "en-IN", hi: "hi-IN-u-nu-latn", te: "te-IN-u-nu-latn", ur: "ur-IN-u-nu-latn" };

const prefersIcs = () => /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent);

export function FunctionsLeaf({ w }: { w: ResolvedWedding }) {
  const { pick } = useLang();
  return (
    <div className="pk-inner">
      <h2 className="pk-heading">{pick(S.leaves[1])}</h2>
      <ol className="inserts">
        {w.events.map((e, i) => (
          <Insert key={e.id} e={e} w={w} open={i === 0} />
        ))}
      </ol>
    </div>
  );
}

function Insert({ e, w, open }: { e: ResolvedEvent; w: ResolvedWedding; open: boolean }) {
  const { t, pick, lang, languages } = useLang();
  const other = languages.find((l) => l !== lang);
  const day = new Date(`${e.date}T12:00:00${w.utcOffset}`);
  const dayNum = new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", timeZone: w.timeZone }).format(day);
  const month = new Intl.DateTimeFormat(LOCALE[lang], { month: "short", timeZone: w.timeZone }).format(day);

  const addToCalendar = () => {
    if (prefersIcs()) window.location.href = `/api/ics?event=${encodeURIComponent(e.id)}`;
    else window.open(googleCalendarUrl(w, e), "_blank", "noopener,noreferrer");
  };

  return (
    <li>
      <details className="insert" open={open}>
        <summary>
          <span className="ins-date" aria-hidden>
            <span className="ins-day">{dayNum}</span>
            <span className="ins-month">{month}</span>
          </span>
          <span className="ins-head">
            <span className="ins-name">{pick(e.name)}</span>
            {other && e.name[other] && e.name[other] !== pick(e.name) ? (
              <span className="ins-alt" lang={other}>
                {e.name[other]}
              </span>
            ) : null}
            <span className="ins-time">{formatTimeRange(e.start, e.end, lang)}</span>
          </span>
        </summary>
        <div className="ins-body">
          {e.image ? (
            <div className="ins-photo">
              <Image
                src={e.image.src}
                alt={pick(e.image.alt)}
                fill
                sizes="(min-width: 1024px) 480px, 90vw"
                style={{ objectFit: "cover", objectPosition: e.image.focus }}
              />
            </div>
          ) : null}
          <p className="sr-only">{formatDate(e.date, lang, { weekday: true })}</p>
          {e.highlight ? (
            <p className="ins-line ins-strong">
              {pick(e.highlight.label)}, {formatTime(e.highlight.time, lang)}
            </p>
          ) : null}
          <p className="ins-line">{pick(e.venue.name)}</p>
          <p className="ins-line ins-muted">{pick(e.venue.address)}</p>
          {e.dressCode ? (
            <p className="ins-line">
              {e.swatch ? <span className="ins-swatch" style={{ background: e.swatch }} aria-hidden /> : null}
              {t("dressCode")}: {pick(e.dressCode)}
            </p>
          ) : null}
          {e.note ? <p className="ins-line ins-muted">{pick(e.note)}</p> : null}
          <p className="ins-actions">
            <button type="button" onClick={addToCalendar}>
              {t("addToCalendar")}
            </button>
            <a href={e.venue.mapsUrl} target="_blank" rel="noopener noreferrer">
              {t("directions")}
            </a>
          </p>
        </div>
      </details>
    </li>
  );
}

type Status = "idle" | "sending" | "done" | "error";
const noSubscribe = () => () => {};

export function ForYouLeaf({ w }: { w: ResolvedWedding }) {
  const { t, pick, lang } = useLang();
  // Prefilled from the personal link (?to=); the server renders an empty field, the browser fills it after hydration.
  const linkName = useSyncExternalStore(
    noSubscribe,
    () => (new URLSearchParams(window.location.search).get("to") ?? "").slice(0, 60),
    () => "",
  );
  const [typed, setName] = useState<string | null>(null);
  const name = typed ?? linkName;
  const [attending, setAttending] = useState<boolean | null>(null);
  const [guests, setGuests] = useState(1);
  const [status, setStatus] = useState<Status>("idle");

  const submit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (attending === null || !name.trim() || status === "sending") return;
    const form = new FormData(ev.currentTarget);
    setStatus("sending");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          attending,
          guests: attending ? guests : 0,
          events: attending ? w.events.map((e) => e.id) : [],
          message: String(form.get("message") ?? "").trim(),
          website: String(form.get("website") ?? ""),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="pk-inner">
      <h2 className="pk-heading">{t("rsvpTitle")}</h2>
      {w.rsvpDeadline ? (
        <p className="pk-small pk-center">
          {t("rsvpBy")} {formatDate(w.rsvpDeadline, lang)}
        </p>
      ) : null}

      {status === "done" ? (
        <p className="reply-done">{attending ? t("thanksYes") : t("thanksNo")}</p>
      ) : (
        <form className="reply" onSubmit={submit}>
          <label className="reply-field">
            <span>{t("yourName")}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" required />
          </label>
          <div className="reply-choice" role="radiogroup" aria-label={t("rsvpTitle")}>
            <button type="button" role="radio" aria-checked={attending === true} onClick={() => setAttending(true)}>
              {t("accept")}
            </button>
            <button type="button" role="radio" aria-checked={attending === false} onClick={() => setAttending(false)}>
              {t("decline")}
            </button>
          </div>
          {attending ? (
            <div className="reply-count">
              <span>{t("guests")}</span>
              <span className="stepper">
                <button type="button" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={t("fewer")}>
                  −
                </button>
                <output aria-live="polite">{guests}</output>
                <button type="button" onClick={() => setGuests((g) => Math.min(w.rsvp.maxGuests, g + 1))} aria-label={t("more")}>
                  +
                </button>
              </span>
            </div>
          ) : null}
          <label className="reply-field">
            <span>{t("message")}</span>
            <textarea name="message" rows={2} maxLength={500} />
          </label>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden />
          <button type="submit" className="reply-send" disabled={attending === null || !name.trim() || status === "sending"}>
            {status === "sending" ? t("sending") : t("send")}
          </button>
          {status === "error" ? <p className="pk-small" role="alert">{t("error")}</p> : null}
          {w.sample ? <p className="pk-small pk-muted">{t("demoNote")}</p> : null}
        </form>
      )}

      <div className="pk-rule" aria-hidden />

      <h3 className="pk-subheading">{pick(S.travel)}</h3>
      <dl className="notes">
        {w.info.map((n) => (
          <div key={n.title.en}>
            <dt>{pick(n.title)}</dt>
            <dd>
              {pick(n.body)}
              {n.link ? (
                <>
                  {" "}
                  <a href={n.link.href} target="_blank" rel="noopener noreferrer">
                    {pick(n.link.label)}
                  </a>
                </>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>

      <div className="pk-rule" aria-hidden />

      {w.hosts ? (
        <div className="pk-hosts">
          <p className="pk-label">{pick(w.hosts.label)}</p>
          <p className="pk-body">{pick(w.hosts.names)}</p>
        </div>
      ) : null}
      {w.kidsLine ? <p className="pk-body pk-center">{pick(w.kidsLine)}</p> : null}
      <p className="pk-closing">{pick(w.closing)}</p>
      <p className="pk-small pk-center">{pick(w.signOff)}</p>
      {w.sample ? <p className="pk-small pk-muted pk-center">{t("sampleNote")}</p> : null}
    </div>
  );
}

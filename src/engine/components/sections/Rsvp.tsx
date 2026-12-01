"use client";

import { useRef, useState, type FormEvent } from "react";
import { useReveals } from "../../hooks/useReveals";
import { formatDate } from "../../lib/dates";
import { useLang } from "../../lib/i18n";
import { fill, useVisitor } from "../../lib/visitor";
import type { ResolvedEvent, ResolvedWedding } from "../../types";
import { usePetalsRef } from "../Fx";
import { SectionHeading } from "../SectionHeading";

type Status = "idle" | "sending" | "done" | "error";

export function Rsvp({ wedding: w, events: list }: { wedding: ResolvedWedding; events: ResolvedEvent[] }) {
  const root = useRef<HTMLElement>(null);
  const petals = usePetalsRef();
  const { t, pick, lang } = useLang();
  const v = useVisitor();
  useReveals(root);

  const [name, setName] = useState(v.name ?? "");
  const [attending, setAttending] = useState<boolean | null>(null);
  const [guests, setGuests] = useState(Math.min(v.seats ?? 1, w.rsvp.maxGuests));
  const [events, setEvents] = useState<string[]>(() => list.map((e) => e.id));
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const toggleEvent = (id: string) =>
    setEvents((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  const submit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (attending === null || !name.trim() || status === "sending") return;
    const website = String(new FormData(ev.currentTarget).get("website") ?? "");
    setStatus("sending");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          attending,
          guests: attending ? guests : 0,
          events: attending ? events : [],
          message: message.trim(),
          website,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("done");
      if (attending) {
        const box = root.current?.getBoundingClientRect();
        petals?.current?.burst({ count: 60, x: window.innerWidth / 2, y: box ? Math.min(window.innerHeight * 0.6, box.top + box.height / 2) : undefined });
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <section ref={root} id="rsvp" className="relative px-6 py-24" aria-labelledby="rsvp-title">
      <SectionHeading
        id="rsvp-title"
        title={t("rsvpTitle")}
        hint={w.rsvpDeadline ? `${t("rsvpBy")} ${formatDate(w.rsvpDeadline, lang)}` : undefined}
      />
      {v.seats ? (
        <p data-reveal className="mx-auto mt-6 max-w-md text-center font-display text-[24px] italic text-gold-2">
          {fill(t(v.seats > 1 ? "seatsKept" : "seatKept"), { seats: v.seats })}
        </p>
      ) : null}

      <div data-reveal className="mx-auto mt-12 max-w-xl rounded-2xl border border-gold/25 bg-bg-2 p-6 sm:p-9">
        {status === "done" ? (
          <div className="py-10 text-center" role="status">
            <p className="pb-1 font-display text-[34px] italic leading-[1.2] text-gold-2">
              {attending ? t("thanksYes") : t("thanksNo")}
            </p>
            {w.sample ? <p className="mt-6 text-[15px] text-ink-3">{t("demoNote")}</p> : null}
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-7" noValidate>
            <label className="field">
              <span className="field-label">{t("yourName")}</span>
              <input
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="field-input"
                autoComplete="name"
              />
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label={t("rsvpTitle")}>
              <button
                type="button"
                role="radio"
                aria-checked={attending === true}
                onClick={() => setAttending(true)}
                className={`choice ${attending === true ? "choice-on" : ""}`}
              >
                {t("accept")}
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={attending === false}
                onClick={() => setAttending(false)}
                className={`choice ${attending === false ? "choice-on" : ""}`}
              >
                {t("decline")}
              </button>
            </div>

            {attending ? (
              <>
                <div className="field">
                  <span className="field-label">{t("guests")}</span>
                  <div className="stepper">
                    <button type="button" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={t("fewer")}>
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                        <path d="M5 12h14" />
                      </svg>
                    </button>
                    <output aria-live="polite">{guests}</output>
                    <button
                      type="button"
                      onClick={() => setGuests((g) => Math.min(w.rsvp.maxGuests, g + 1))}
                      aria-label={t("more")}
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </button>
                  </div>
                </div>
                <fieldset className="field">
                  <legend className="field-label">{t("attending")}</legend>
                  <div className="mt-2 flex flex-wrap gap-2.5">
                    {list.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        aria-pressed={events.includes(e.id)}
                        onClick={() => toggleEvent(e.id)}
                        className={`chip ${events.includes(e.id) ? "chip-on" : ""}`}
                      >
                        {pick(e.name)}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </>
            ) : null}

            <label className="field">
              <span className="field-label">{t("message")}</span>
              <textarea
                rows={3}
                maxLength={500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="field-input resize-none"
              />
            </label>

            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

            <button type="submit" className="btn-solid" disabled={attending === null || !name.trim() || status === "sending"}>
              {status === "sending" ? t("sending") : t("send")}
            </button>
            {status === "error" ? (
              <p className="text-center text-[15px] text-[#f2a3a3]" role="alert">
                {t("error")}
              </p>
            ) : null}
          </form>
        )}
      </div>
    </section>
  );
}

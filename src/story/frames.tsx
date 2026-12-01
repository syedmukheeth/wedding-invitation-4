"use client";

/**
 * Frames every design shares. Culture frames (the reveal, invocation, families, the reply moment)
 * live in `@/story-site/frames`. Shared by every design: keep identical across sites.
 */
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { brand } from "@/config/brand";
import { CARD_THEME, CARD_TOP, PICS, S, defaultRole } from "@/story-site/strings";
import { ReplyMoment } from "@/story-site/frames";
import { formatDate, formatTime, formatTimeRange, googleCalendarUrl } from "@/engine/lib/dates";
import { useLang } from "@/engine/lib/i18n";
import type { Milestone, ResolvedEvent, ResolvedWedding } from "@/engine/types";
import { callName, fill, useGuest } from "./guest";
import { shareCard, useCard } from "./ShareCard";
import { useStory } from "./StoryPlayer";

/** Stagger index for a line's entrance. */
export const cue = (i: number) => ({ "--i": i }) as CSSProperties;

/** Line that writes itself in the family's hand. */
function Hand({ children, i = 0, className = "" }: { children: string; i?: number; className?: string }) {
  return (
    <p className={`hand write ${className}`} style={cue(i)}>
      {children}
    </p>
  );
}

const whoFor = (pick: (v?: { en: string }) => string, name: string | null, family: boolean) =>
  name ? fill(pick(family ? S.withFamily : { en: "{name}" }), { name }) : pick(S.everyone);

export function ForYouFrame() {
  const { pick } = useLang();
  const g = useGuest();
  const call = callName(g);
  return (
    <div className="fr-centre">
      <Hand i={0} className="hand-xl">
        {fill(pick(call ? S.forYouCall : S.forYouPlain), { call })}
      </Hand>
      <p className="cue line" style={cue(5)}>
        {pick(S.forYouSub)}
      </p>
    </div>
  );
}

export function ElderFrame() {
  const { pick, lang } = useLang();
  const { hold } = useStory();
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const src = S.elder.audio;

  // A real recording plays on arrival; the story waits for it to finish.
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    hold(true);
    a.play()
      .then(() => setPlaying(true))
      .catch(() => hold(false));
    return () => {
      a.pause();
      hold(false);
    };
  }, [hold]);

  return (
    <div className="fr-bottom">
      <figure className="print print-tilt cue" style={cue(0)}>
        <Image src={PICS.elder.src} alt="" width={480} height={360} sizes="60vw" style={{ objectPosition: PICS.elder.focus }} />
      </figure>
      <p className="cue caps" style={cue(1)}>
        {pick(S.elder.who)}
      </p>
      <Hand i={2} className="hand-l">{`“${pick(S.elder.line)}”`}</Hand>
      <p className="cue small" style={cue(6)} lang={lang}>
        {pick(S.elder.name)}
      </p>
      {src ? (
        <div className="voice" data-interactive>
          <audio
            ref={audio}
            src={src}
            onTimeUpdate={(e) => setT(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
            onEnded={() => {
              setPlaying(false);
              hold(false);
            }}
          />
          <span className="wave" style={{ "--t": t } as CSSProperties} data-playing={playing || undefined} aria-hidden>
            {Array.from({ length: 28 }, (_, i) => (
              <i key={i} style={{ height: `${30 + ((i * 47) % 70)}%` }} />
            ))}
          </span>
        </div>
      ) : null}
    </div>
  );
}

export function MemoryFrame() {
  const { pick } = useLang();
  const g = useGuest();
  return (
    <div className="fr-bottom">
      <div className="album" aria-hidden>
        {PICS.album.map((p, i) => (
          <figure key={p.src + i} className="print cue" style={{ ...cue(i), "--r": `${[-7, 5, -2][i]}deg` } as CSSProperties}>
            <Image src={p.src} alt="" width={420} height={320} sizes="50vw" style={{ objectPosition: p.focus }} />
          </figure>
        ))}
      </div>
      {g.year ? (
        <p className="cue year" style={cue(3)}>
          {g.year}
        </p>
      ) : null}
      <Hand i={4} className="hand-l">
        {g.memory ?? pick(S.memoryDefault)}
      </Hand>
      <p className="cue personal" style={cue(8)}>
        {pick(S.memorySub)}
      </p>
    </div>
  );
}

export function StoryFrame({ w, m, first }: { w: ResolvedWedding; m: Milestone; first: boolean }) {
  const { pick } = useLang();
  const year = m.year === "{wedding}" ? w.weddingDate.slice(0, 4) : m.year;
  return (
    <div className="fr-bottom">
      {first ? (
        <p className="cue caps" style={cue(0)}>
          {pick(S.storyTitle)}
        </p>
      ) : null}
      <p className="cue year" style={cue(1)}>
        {year}
      </p>
      <p className="cue story-line" style={cue(2)}>
        {pick(m.text)}
      </p>
    </div>
  );
}

export function RoleFrame({ w }: { w: ResolvedWedding }) {
  const { pick, lang } = useLang();
  const g = useGuest();
  const role = g.role ?? pick(defaultRole(g.relation));
  return (
    <div className="fr-centre">
      <p className="cue caps" style={cue(0)}>
        {pick(S.roleTitle)}
      </p>
      <div className="role-seal cue" style={cue(1)} aria-hidden>
        <span>
          {pick(w.couple.a.short).slice(0, 1)}
          <em>&</em>
          {pick(w.couple.b.short).slice(0, 1)}
        </span>
      </div>
      <p className="cue role" style={cue(2)}>
        {role}
      </p>
      {g.name ? (
        <p className="cue hand hand-m" style={cue(3)}>
          {g.name}
        </p>
      ) : null}
      <p className="cue small" style={cue(4)}>
        {fill(pick(S.roleSub), { date: formatDate(w.events[0]?.date ?? w.weddingDate, lang) })}
      </p>
    </div>
  );
}

const prefersIcs = () => /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent);

export function EventFrame({ w, e }: { w: ResolvedWedding; e: ResolvedEvent }) {
  const { pick, t, lang, languages } = useLang();
  const g = useGuest();
  const call = callName(g);
  const other = languages.find((l) => l !== lang);

  const addToCalendar = () => {
    if (prefersIcs()) window.location.assign(`/api/ics?event=${encodeURIComponent(e.id)}`);
    else window.open(googleCalendarUrl(w, e), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fr-bottom">
      <h2 className="cue ev-name" style={cue(0)}>
        {pick(e.name)}
      </h2>
      {other && e.name[other] && e.name[other] !== pick(e.name) ? (
        <p className="cue ev-alt" lang={other} style={cue(1)}>
          {e.name[other]}
        </p>
      ) : null}
      <p className="cue ev-when" style={cue(2)}>
        {formatDate(e.date, lang, { weekday: true })}
        <br />
        {formatTimeRange(e.start, e.end, lang)}
      </p>
      {e.highlight ? (
        <p className="cue ev-high" style={cue(3)}>
          {pick(e.highlight.label)}, {formatTime(e.highlight.time, lang)}
        </p>
      ) : null}
      <p className="cue ev-venue" style={cue(3)}>
        {pick(e.venue.name)}
      </p>
      {e.dressCode ? (
        <p className="cue ev-dress" style={cue(4)}>
          {e.swatch ? <span className="swatch" style={{ background: e.swatch }} aria-hidden /> : null}
          {t("dressCode")}: {pick(e.dressCode)}
        </p>
      ) : null}
      <p className="cue personal" style={cue(5)}>
        {fill(pick(call ? S.eventCall : S.eventPlain), { call, time: formatTime(e.start, lang) })}
      </p>
      <p className="cue actions" style={cue(6)}>
        <button type="button" onClick={addToCalendar}>
          {t("addToCalendar")}
        </button>
        <a href={e.venue.mapsUrl} target="_blank" rel="noopener noreferrer">
          {t("directions")}
        </a>
      </p>
    </div>
  );
}

type Status = "idle" | "sending" | "done" | "error";

export function SeatFrame({ w, events }: { w: ResolvedWedding; events: ResolvedEvent[] }) {
  const { t, pick } = useLang();
  const g = useGuest();
  const call = callName(g);
  const max = Math.max(1, Math.min(g.seats ?? w.rsvp.maxGuests, 20));
  const [name, setName] = useState(g.name ?? "");
  const [attending, setAttending] = useState<boolean | null>(null);
  const [count, setCount] = useState(Math.min(g.seats ?? 1, max));
  const [chosen, setChosen] = useState<string[]>(events.map((e) => e.id));
  const [status, setStatus] = useState<Status>("idle");

  const heading = g.seats
    ? fill(pick(call ? (g.seats === 1 ? S.seatKept : S.seatsKept) : S.seatsPlain), { call, seats: g.seats })
    : t("rsvpTitle");
  const toggle = (id: string) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  const submit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (attending === null || !name.trim() || status === "sending") return;
    setStatus("sending");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          attending,
          guests: attending ? count : 0,
          events: attending ? chosen : [],
          message: "",
          website: "",
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="fr-centre fr-form">
      {status === "done" && attending ? <ReplyMoment /> : null}
      <h2 className="cue title" style={cue(0)}>
        {heading}
      </h2>
      {status === "done" ? (
        <p className="cue done" style={cue(1)}>
          {attending ? pick(S.seatYes) : t("thanksNo")}
        </p>
      ) : (
        <form className="cue reply" style={cue(1)} onSubmit={submit} data-interactive>
          {g.name ? null : (
            <label className="reply-field">
              <span>{t("yourName")}</span>
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" required />
            </label>
          )}
          <div className="yesno" role="radiogroup" aria-label={t("rsvpTitle")}>
            <button type="button" role="radio" aria-checked={attending === true} onClick={() => setAttending(true)}>
              {t("accept")}
            </button>
            <button type="button" role="radio" aria-checked={attending === false} onClick={() => setAttending(false)}>
              {t("decline")}
            </button>
          </div>
          {attending ? (
            <>
              <div className="count">
                <span>{t("guests")}</span>
                <span className="seat-stepper">
                  <button type="button" onClick={() => setCount((c) => Math.max(1, c - 1))} aria-label={t("fewer")}>
                    −
                  </button>
                  <output aria-live="polite">{count}</output>
                  <button type="button" onClick={() => setCount((c) => Math.min(max, c + 1))} aria-label={t("more")}>
                    +
                  </button>
                </span>
              </div>
              {events.length > 1 ? (
                <fieldset className="which">
                  <legend>{t("attending")}</legend>
                  {events.map((e) => (
                    <label key={e.id} className={chosen.includes(e.id) ? "on" : undefined}>
                      <input type="checkbox" checked={chosen.includes(e.id)} onChange={() => toggle(e.id)} />
                      {pick(e.name)}
                    </label>
                  ))}
                </fieldset>
              ) : null}
            </>
          ) : null}
          <button type="submit" className="send" disabled={attending === null || !name.trim() || status === "sending"}>
            {status === "sending" ? t("sending") : t("send")}
          </button>
          {status === "error" ? (
            <p className="small" role="alert">
              {t("error")}
            </p>
          ) : null}
          {w.sample ? <p className="small muted">{t("demoNote")}</p> : null}
        </form>
      )}
    </div>
  );
}

export function CardFrame({ w }: { w: ResolvedWedding }) {
  const { pick, lang } = useLang();
  const g = useGuest();
  const [state, setState] = useState<"idle" | "shared" | "saved" | "cancelled">("idle");
  const card = useCard(CARD_THEME, {
    top: CARD_TOP,
    invited: pick(S.invited),
    name: whoFor(pick, g.name, g.family),
    role: g.role ?? pick(defaultRole(g.relation)),
    couple: `${pick(w.couple.a.short)} & ${pick(w.couple.b.short)}`,
    when: `${formatDate(w.weddingDate, lang)}, ${pick(w.city).split(",")[0]}`,
    mark: brand.name.toLowerCase(),
    rtl: lang === "ur",
  });

  const share = async () => {
    if (!card) return;
    setState(await shareCard(card.file, window.location.origin));
  };

  return (
    <div className="fr-centre">
      <p className="cue line" style={cue(0)}>
        {pick(S.cardTitle)}
      </p>
      <div className="card-preview cue" style={cue(1)}>
        {card ? (
          // A generated blob, not a static asset: next/image cannot optimise it.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={card.url} alt="" />
        ) : (
          <span className="card-wait" />
        )}
      </div>
      <p className="cue actions centre" style={cue(2)}>
        <button type="button" className="primary" onClick={share} disabled={!card}>
          {pick(S.share)}
        </button>
        {card ? (
          <a href={card.url} download="my-invite.jpg" onClick={() => setState("saved")}>
            {state === "saved" ? pick(S.saved) : pick(S.save)}
          </a>
        ) : null}
      </p>
    </div>
  );
}

export function BlessingFrame({ w }: { w: ResolvedWedding }) {
  const { pick, t } = useLang();
  const g = useGuest();
  const { hold } = useStory();
  const [mode, setMode] = useState<"idle" | "recording" | "recorded" | "typing" | "sent">("idle");
  const [clip, setClip] = useState<{ url: string; blob: Blob } | null>(null);
  const [text, setText] = useState("");
  const rec = useRef<MediaRecorder | null>(null);
  const canRecord = typeof window !== "undefined" && "MediaRecorder" in window && !!navigator.mediaDevices;

  useEffect(() => () => hold(false), [hold]);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const parts: Blob[] = [];
      r.ondataavailable = (e) => parts.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(parts, { type: r.mimeType });
        setClip({ url: URL.createObjectURL(blob), blob });
        setMode("recorded");
      };
      rec.current = r;
      r.start();
      hold(true);
      setMode("recording");
      window.setTimeout(() => r.state === "recording" && r.stop(), 15000);
    } catch {
      setMode("typing");
    }
  };
  const stop = () => rec.current?.state === "recording" && rec.current.stop();

  const send = async () => {
    const body = new FormData();
    body.set("name", g.name ?? "");
    if (clip) body.set("voice", clip.blob, "blessing.webm");
    if (text.trim()) body.set("text", text.trim());
    await fetch("/api/blessing", { method: "POST", body }).catch(() => {});
    hold(false);
    setMode("sent");
  };

  return (
    <div className="fr-bottom fr-form">
      <h2 className="cue title" style={cue(0)}>
        {pick(S.blessingTitle)}
      </h2>
      <p className="cue line" style={cue(1)}>
        {pick(S.blessingPrompt)}
      </p>
      {mode === "sent" ? (
        <p className="done">{pick(S.blessingThanks)}</p>
      ) : (
        <div className="cue blessing" style={cue(2)} data-interactive>
          {mode === "typing" ? (
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onFocus={() => hold(true)}
              rows={3}
              maxLength={300}
              aria-label={pick(S.blessingTitle)}
            />
          ) : null}
          {mode === "recorded" && clip ? <audio src={clip.url} controls /> : null}
          <p className="actions centre">
            {canRecord && mode === "idle" ? (
              <button type="button" className="primary" onClick={start}>
                <span className="dot" aria-hidden /> {pick(S.record)}
              </button>
            ) : null}
            {mode === "recording" ? (
              <button type="button" className="primary rec" onClick={stop}>
                <span className="dot" aria-hidden /> {pick(S.stop)}
              </button>
            ) : null}
            {mode === "recorded" ? (
              <button type="button" onClick={() => setMode("idle")}>
                {pick(S.again)}
              </button>
            ) : null}
            {mode === "idle" ? (
              <button type="button" onClick={() => setMode("typing")}>
                {pick(S.orType)}
              </button>
            ) : null}
            {mode === "recorded" || (mode === "typing" && text.trim()) ? (
              <button type="button" className="primary" onClick={send}>
                {pick(S.sendBlessing)}
              </button>
            ) : null}
          </p>
          {w.sample ? <p className="small muted">{t("demoNote")}</p> : null}
        </div>
      )}
    </div>
  );
}

export function EndFrame({ w }: { w: ResolvedWedding }) {
  const { pick } = useLang();
  const { restart } = useStory();
  return (
    <div className="fr-centre">
      <p className="cue closing" style={cue(0)}>
        {pick(w.closing)}
      </p>
      <p className="cue hand hand-m" style={cue(1)}>
        {pick(w.signOff)}
      </p>
      {w.kidsLine ? (
        <p className="cue small" style={cue(2)}>
          {pick(w.kidsLine)}
        </p>
      ) : null}
      <p className="cue actions centre" style={cue(3)}>
        <button type="button" onClick={restart}>
          {pick(S.replay)}
        </button>
      </p>
      <p className="cue small muted made" style={cue(4)}>
        {fill(pick(S.madeBy), { brand: brand.name })}
      </p>
    </div>
  );
}

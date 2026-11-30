"use client";

/** Design 4 (Telugu, Hyderabad): envelope, the Subhalekha and the Sumuhurtham page. */
import { useState, type ReactNode } from "react";
import { formatDate, formatTime } from "@/engine/lib/dates";
import { useLang } from "@/engine/lib/i18n";
import type { ResolvedWedding } from "@/engine/types";
import { S } from "./strings";

/** Kumkum envelope with pasupu pressed on all four corners, as every Subhalekha is marked before it is given. */
export function EnvelopeFront({ w, address }: { w: ResolvedWedding; address: ReactNode }) {
  const { pick } = useLang();
  return (
    <>
      <span className="ev-flap" aria-hidden />
      <span className="ev-border" aria-hidden />
      {["tl", "tr", "bl", "br"].map((c) => (
        <span key={c} className={`pasupu-dot ${c}`} aria-hidden />
      ))}
      <span className="ev-front">
        <span className="ev-title" lang="te">
          {S.deity}
        </span>
        <span className="ev-heading" lang="te">
          శుభలేఖ
        </span>
        {address}
        <span className="ev-from">
          {pick(w.couple.b.short)} {pick(S.with)} {pick(w.couple.a.short)}
        </span>
      </span>
    </>
  );
}

/** Parents are printed as one unit ("... దంపతుల కుమార్తె"): drop a trailing "దంపతులు" the content may already carry. */
const couple = (parents: string) => parents.replace(/\s*దంపతులు\s*$/u, "").trim();

/** The Subhalekha in print order: deity line, Srirastu, the bride's family first, the sumuhurtham, the request. */
export function InvitationLeaf({ w }: { w: ResolvedWedding }) {
  const { pick, lang } = useLang();
  const main = w.events.find((e) => e.highlight) ?? w.events.find((e) => e.dayOffset === 0) ?? w.events[0];
  const [groom, bride] = w.families;

  return (
    <div className="patrika">
      <p className="pk-deity" lang="te">
        {S.deity}
      </p>
      {w.invocation ? (
        <p className="pk-mantra" lang="te">
          {w.invocation.line}
        </p>
      ) : null}
      <h1 className="pk-title">{pick(S.heading)}</h1>
      {w.blessings ? <p className="pk-small">{pick(w.blessings)}</p> : null}

      <div className="pk-couple">
        {bride ? (
          <>
            <p className="pk-small">
              {lang === "te" ? `${couple(pick(bride.parents))} ${pick(S.daughterOf)}` : `${pick(S.daughterOf)} ${pick(bride.parents)}`}
            </p>
            <p className="pk-name">{pick(bride.child)}</p>
          </>
        ) : null}
        <p className="pk-with">{pick(S.with)}</p>
        {groom ? (
          <>
            <p className="pk-small">
              {lang === "te" ? `${couple(pick(groom.parents))} ${pick(S.sonOf)}` : `${pick(S.sonOf)} ${pick(groom.parents)}`}
            </p>
            <p className="pk-name">{pick(groom.child)}</p>
          </>
        ) : null}
        <p className="pk-small">{pick(S.wedding)}</p>
      </div>

      <div className="pk-rule" aria-hidden />

      <p className="pk-date">{formatDate(main.date, lang, { weekday: true })}</p>
      {main.highlight ? (
        <p className="pk-muhurat">
          {lang === "te"
            ? `${formatTime(main.highlight.time, lang)} ${pick(S.atMuhurtham)}`
            : `${pick(main.highlight.label)}, ${formatTime(main.highlight.time, lang)}`}
        </p>
      ) : null}
      <p className="pk-small">
        {pick(S.venue)}: {pick(main.venue.name)}, {pick(w.city)}
      </p>
      <p className="pk-body">{pick(S.request)}</p>
    </div>
  );
}

/** Rice grains for one throw: fixed positions, so the server and the browser agree. */
const GRAINS = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 37) % 100,
  delay: ((i * 53) % 40) / 100,
  drift: ((i * 29) % 40) - 20,
  pearl: i % 5 === 0,
}));

/** Sumuhurtham: the time, the three moments, and talambralu the guest can throw. */
export function RitualLeaf({ w }: { w: ResolvedWedding }) {
  const { pick, lang } = useLang();
  const main = w.events.find((e) => e.highlight) ?? w.events[0];
  const [throws, setThrows] = useState(0);

  return (
    <div className="pk-inner ritual">
      {throws > 0 ? (
        <div key={throws} className="talambralu" aria-hidden>
          {GRAINS.map((g, i) => (
            <span
              key={i}
              className={g.pearl ? "grain pearl" : "grain"}
              style={{ left: `${g.x}%`, animationDelay: `${g.delay}s`, ["--drift" as string]: `${g.drift}px` }}
            />
          ))}
        </div>
      ) : null}
      <h2 className="pk-heading">{pick(S.leaves[2])}</h2>
      {main.highlight ? <p className="pk-big-time">{formatTime(main.highlight.time, lang)}</p> : null}
      <p className="pk-body pk-center">{pick(S.momentsIntro)}</p>
      <ol className="steps">
        {S.moments.map((m, i) => (
          <li key={i}>
            <p className="step-title">{pick(m.title)}</p>
            <p className="step-text">{pick(m.text)}</p>
          </li>
        ))}
      </ol>
      <p className="pk-center">
        <button type="button" className="throw" onClick={() => setThrows((n) => n + 1)}>
          {pick(S.throwRice)}
        </button>
      </p>
    </div>
  );
}

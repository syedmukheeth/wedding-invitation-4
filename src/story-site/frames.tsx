"use client";

/** Design 4 frames: the jasmine-tied Subhalekha, the deity line and sumuhurtham, the families, talambralu. */
import type { CSSProperties } from "react";
import { formatDate, formatTime } from "@/engine/lib/dates";
import { useLang } from "@/engine/lib/i18n";
import type { ResolvedWedding } from "@/engine/types";
import { callName, fill, useGuest } from "@/story/guest";
import { Reveal } from "@/story/Reveal";
import { S } from "./strings";

const cue = (i: number) => ({ "--i": i }) as CSSProperties;

/** A kumkum Subhalekha with pasupu on its corners, tied with a string of jasmine. The guest pulls the string. */
export function RevealFrame({ w, onOpen }: { w: ResolvedWedding; onOpen: () => void }) {
  const { pick } = useLang();
  const g = useGuest();
  const name = g.name ? fill(pick(g.family ? S.withFamily : { en: "{name}" }), { name: g.name }) : pick(S.everyone);

  return (
    <Reveal
      axis="x"
      distance={200}
      hint={pick(S.pull)}
      label={pick(S.open)}
      onOpen={onOpen}
      art={
        <div className="env" aria-hidden>
          <div className="env-card">
            <span className="env-card-om" lang="te">
              {S.deity}
            </span>
            <span className="env-card-names">
              {pick(w.couple.b.short)} <em>&</em> {pick(w.couple.a.short)}
            </span>
          </div>
          <div className="env-body">
            <span className="env-to">{pick(S.to)}</span>
            <span className="env-name">{name}</span>
          </div>
          <div className="env-lid">
            <span className="tilak" />
          </div>
          {["tl", "tr", "bl", "br"].map((c) => (
            <span key={c} className={`corner-pasupu ${c}`} />
          ))}
          <div className="mauli" />
        </div>
      }
      handle={
        <span className="tassel" aria-hidden>
          <i />
          <i />
          <i />
        </span>
      }
    />
  );
}

/** Drops a trailing "దంపతులు" the content may carry, since the line already ends "దంపతుల కుమార్తె". */
const couple = (parents: string) => parents.replace(/\s*దంపతులు\s*$/u, "").trim();

export function InvocationFrame({ w }: { w: ResolvedWedding }) {
  const { pick, lang } = useLang();
  const main = w.events.find((e) => e.highlight) ?? w.events.find((e) => e.dayOffset === 0) ?? w.events[0];
  return (
    <div className="fr-bottom fr-mid">
      <p className="cue mantra" lang="te" style={cue(0)}>
        {S.deity}
      </p>
      {w.invocation ? (
        <p className="cue shloka" lang="te" style={cue(1)}>
          {w.invocation.line}
        </p>
      ) : null}
      <h1 className="cue display" style={cue(2)}>
        {pick(S.heading)}
      </h1>
      <p className="cue names-s" style={cue(3)}>
        <span className="foil">{pick(w.couple.b.short)}</span> <em>&</em> <span className="foil">{pick(w.couple.a.short)}</span>
      </p>
      {main?.highlight ? (
        <p className="cue muhurtham" style={cue(4)}>
          <span className="caps">{pick(S.sumuhurtham)}</span>
          <span className="big-time">{formatTime(main.highlight.time, lang)}</span>
          <span className="small">{formatDate(main.date, lang, { weekday: true })}</span>
        </p>
      ) : null}
    </div>
  );
}

/** The Subhalekha's order: the bride's family first, then the groom's. */
export function FamiliesFrame({ w }: { w: ResolvedWedding }) {
  const { pick, lang } = useLang();
  const g = useGuest();
  const call = callName(g);
  const [groom, bride] = w.families;
  const parentsLine = (parents: string, rel: string) => (lang === "te" ? `${couple(parents)} ${rel}` : `${rel} ${parents}`);
  return (
    <div className="fr-centre titles">
      {w.blessings ? (
        <p className="cue small" style={cue(0)}>
          {pick(w.blessings)}
        </p>
      ) : null}
      {bride ? (
        <div className="cue" style={cue(1)}>
          <p className="small">{parentsLine(pick(bride.parents), pick(S.daughterOf))}</p>
          <p className="credit-name">{pick(bride.child)}</p>
        </div>
      ) : null}
      {groom ? (
        <div className="cue" style={cue(2)}>
          <p className="small">{parentsLine(pick(groom.parents), pick(S.sonOf))}</p>
          <p className="credit-name">{pick(groom.child)}</p>
        </div>
      ) : null}
      <p className="cue personal" style={cue(3)}>
        {fill(pick(call ? S.requestCall : S.request), { call })}
      </p>
    </div>
  );
}

/** Rice grains for one throw: fixed positions, so the server and the browser agree. */
const GRAINS = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 37) % 100,
  delay: ((i * 53) % 50) / 100,
  drift: ((i * 29) % 60) - 30,
  spin: ((i * 71) % 300) + 120,
  tone: i % 5 === 0 ? 2 : i % 2,
}));

/** The yes: talambralu, turmeric rice and pearls, showered once. */
export function ReplyMoment() {
  return (
    <div className="petals" aria-hidden>
      {GRAINS.map((p, i) => (
        <span
          key={i}
          className={`petal grain t${p.tone}`}
          style={{ left: `${p.x}%`, animationDelay: `${p.delay}s`, "--drift": `${p.drift}px`, "--spin": `${p.spin}deg` } as CSSProperties}
        />
      ))}
    </div>
  );
}

"use client";

/**
 * The invite as stories made for one guest: a sealed object they pull open, their name in the
 * family's hand, the eldest's words, a memory, the couple's story, the families' invitation,
 * their role, their functions, their seat, a card to post, a blessing to leave.
 * Shared by every design: keep identical across sites.
 */
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { FamiliesFrame, InvocationFrame, RevealFrame } from "@/story-site/frames";
import { PICS, S } from "@/story-site/strings";
import { AudioProvider, useAudio } from "@/engine/lib/audio";
import { LangProvider, useLang } from "@/engine/lib/i18n";
import type { ResolvedWedding } from "@/engine/types";
import {
  BlessingFrame,
  CardFrame,
  ElderFrame,
  EndFrame,
  EventFrame,
  ForYouFrame,
  MemoryFrame,
  RoleFrame,
  SeatFrame,
  StoryFrame,
} from "./frames";
import { GuestProvider, useGuest, type StoryGuest } from "./guest";
import { StoryPlayer, type Frame } from "./StoryPlayer";

export function StoryApp({ wedding, guest }: { wedding: ResolvedWedding; guest: StoryGuest }) {
  return (
    <LangProvider languages={wedding.languages}>
      <AudioProvider src={wedding.music?.src}>
        <GuestProvider guest={guest}>
          <Story w={wedding} />
        </GuestProvider>
      </AudioProvider>
    </LangProvider>
  );
}

const MOTION = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (cb: () => void) => {
  const mq = window.matchMedia(MOTION);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

function Story({ w }: { w: ResolvedWedding }) {
  const { lang, languages, setLang, pick, dir, t } = useLang();
  const g = useGuest();
  const audio = useAudio();
  const [open, setOpen] = useState(false);
  const [elder, setElder] = useState(false);
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(MOTION).matches, () => false);

  const events = useMemo(() => (g.events ? w.events.filter((e) => g.events!.includes(e.id)) : w.events), [w.events, g.events]);

  const frames: Frame[] = useMemo(() => {
    const story = w.milestones.map((m, i) => ({
      id: `story-${i}`,
      label: S.f.story,
      ms: 5200,
      bg: PICS.story[i % PICS.story.length],
      node: <StoryFrame w={w} m={m} first={i === 0} />,
    }));
    return [
      { id: "for-you", label: S.f.forYou, ms: 6500, bg: PICS.forYou, node: <ForYouFrame /> },
      { id: "elder", label: S.f.elder, ms: 9000, tone: "paper", node: <ElderFrame /> },
      { id: "memory", label: S.f.memory, ms: 8000, tone: "paper", node: <MemoryFrame /> },
      ...story,
      { id: "invocation", label: S.f.invocation, ms: 6500, bg: PICS.invocation, node: <InvocationFrame w={w} /> },
      { id: "families", label: S.f.families, ms: 11000, node: <FamiliesFrame w={w} /> },
      { id: "role", label: S.f.role, ms: 7000, node: <RoleFrame w={w} /> },
      ...events.map((e) => ({ id: e.id, label: e.name, ms: 9000, bg: e.image ?? PICS.events[e.id], node: <EventFrame w={w} e={e} /> })),
      ...(w.rsvp.enabled ? [{ id: "seat", label: S.f.seat, ms: null, node: <SeatFrame w={w} events={events} /> }] : []),
      { id: "card", label: S.f.card, ms: null, node: <CardFrame w={w} /> },
      { id: "blessing", label: S.f.blessing, ms: null, bg: PICS.blessing, node: <BlessingFrame w={w} /> },
      { id: "end", label: S.f.end, ms: null, bg: PICS.end, node: <EndFrame w={w} /> },
    ];
  }, [w, events]);

  const onOpen = () => {
    audio.start();
    setOpen(true);
  };
  const onRestart = useCallback(() => setOpen(false), []);

  const other = languages.find((l) => l !== lang);
  const tools = (
    <>
      <span className="mono">
        {pick(w.couple.a.short)} <em>&</em> {pick(w.couple.b.short)}
      </span>
      <span className="tools" data-interactive>
        {other ? (
          <button type="button" onClick={() => setLang(other)} lang={other}>
            {S.switchTo[other] ?? other.toUpperCase()}
          </button>
        ) : null}
        <button type="button" aria-pressed={elder} onClick={() => setElder((v) => !v)} aria-label={pick(S.largeText)}>
          <span aria-hidden className="aa">
            Aa
          </span>
        </button>
        {audio.available ? (
          <button type="button" aria-pressed={audio.playing} onClick={audio.toggle} aria-label={t(audio.playing ? "pauseMusic" : "playMusic")}>
            <span aria-hidden>♪</span>
          </button>
        ) : null}
      </span>
    </>
  );

  return (
    <div className={`invite${elder ? " elder" : ""}${reduced ? " still" : ""}`} data-lang={lang} lang={lang} dir={dir}>
      {open ? (
        <StoryPlayer frames={frames} still={elder || reduced} tools={tools} onRestart={onRestart} />
      ) : (
        <div className="opening">
          <RevealFrame w={w} onOpen={onOpen} />
        </div>
      )}
    </div>
  );
}

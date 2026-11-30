"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

interface AudioState {
  available: boolean;
  playing: boolean;
  /** Must be called from inside a user gesture (tap/click). */
  start: () => void;
  toggle: () => void;
}

const AudioContextReact = createContext<AudioState>({
  available: false,
  playing: false,
  start: () => {},
  toggle: () => {},
});

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

/**
 * Background music. Never autoplays: `start()` runs inside the "Tap to open" gesture.
 * Uses a Web Audio gain node for fades because iOS ignores `audio.volume`.
 */
export function AudioProvider({ src, children }: { src?: string; children: ReactNode }) {
  const el = useRef<HTMLAudioElement | null>(null);
  const graph = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);
  const wantPlaying = useRef(false);
  const [playing, setPlaying] = useState(false);

  const ensure = useCallback(() => {
    if (!src) return null;
    if (!el.current) {
      const audio = new Audio(src);
      audio.loop = true;
      audio.preload = "auto";
      el.current = audio;
      try {
        const AC = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
        if (AC) {
          const ctx = new AC();
          const gain = ctx.createGain();
          gain.gain.value = 0;
          ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination);
          graph.current = { ctx, gain };
        }
      } catch {
        graph.current = null;
      }
    }
    return el.current;
  }, [src]);

  const fadeTo = useCallback((target: number, ms: number) => {
    const g = graph.current;
    if (g) {
      const now = g.ctx.currentTime;
      g.gain.gain.cancelScheduledValues(now);
      g.gain.gain.setValueAtTime(g.gain.gain.value, now);
      g.gain.gain.linearRampToValueAtTime(target, now + ms / 1000);
    } else if (el.current) {
      el.current.volume = target;
    }
  }, []);

  const play = useCallback(() => {
    const audio = ensure();
    if (!audio) return;
    wantPlaying.current = true;
    void graph.current?.ctx.resume();
    audio
      .play()
      .then(() => {
        setPlaying(true);
        fadeTo(0.55, 2400);
      })
      .catch(() => {
        wantPlaying.current = false;
        setPlaying(false);
      });
  }, [ensure, fadeTo]);

  const pause = useCallback(() => {
    const audio = el.current;
    wantPlaying.current = false;
    setPlaying(false);
    if (!audio) return;
    fadeTo(0, 350);
    window.setTimeout(() => {
      if (!wantPlaying.current) audio.pause();
    }, 380);
  }, [fadeTo]);

  // Pause in background tabs, resume on return.
  useEffect(() => {
    const onVisibility = () => {
      const audio = el.current;
      if (!audio) return;
      if (document.hidden) audio.pause();
      else if (wantPlaying.current) void audio.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(
    () => () => {
      el.current?.pause();
      void graph.current?.ctx.close();
    },
    [],
  );

  const value = useMemo<AudioState>(
    () => ({ available: Boolean(src), playing, start: play, toggle: () => (playing ? pause() : play()) }),
    [src, playing, play, pause],
  );

  return <AudioContextReact.Provider value={value}>{children}</AudioContextReact.Provider>;
}

export const useAudio = () => useContext(AudioContextReact);

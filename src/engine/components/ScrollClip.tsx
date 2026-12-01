"use client";

import { useEffect, useRef, useState } from "react";
import type { Clip, ImageAsset } from "../types";

/** Slow networks, Save-Data and reduced motion get the still frame only. */
function stillsOnly() {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
  const c = nav.connection;
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    Boolean(c?.saveData) ||
    /(^|-)2g$/.test(c?.effectiveType ?? "")
  );
}

/**
 * Footage behind a scene. Shows the still first, loads the clip only when the scene is near,
 * plays it once when the scene arrives (a little slower, like film), and holds the last frame.
 * It never loops and pauses as soon as the scene leaves.
 */
export function ScrollClip({
  clip,
  image,
  className = "",
  rate = 0.85,
}: {
  clip?: Clip;
  image?: ImageAsset;
  className?: string;
  rate?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || !clip || stillsOnly()) return;
    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLoad(true);
          near.disconnect();
        }
      },
      { rootMargin: "80% 0px" },
    );
    near.observe(el);
    return () => near.disconnect();
  }, [clip]);

  useEffect(() => {
    const el = box.current;
    const v = video.current;
    if (!el || !v || !load) return;
    v.playbackRate = rate;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (v.ended) v.currentTime = 0;
          v.playbackRate = rate;
          v.play().catch(() => {});
        } else v.pause();
      },
      { threshold: 0.35 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, [load, rate]);

  const poster = clip?.poster ?? image?.src;
  const focus = clip?.focus ?? image?.focus;

  return (
    <div ref={box} className={`clip absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={poster} alt="" className="clip-media" style={{ objectPosition: focus }} loading="lazy" decoding="async" />
      ) : null}
      {clip && load ? (
        <video
          ref={video}
          className="clip-media"
          style={{ objectPosition: focus }}
          src={clip.src}
          poster={clip.poster}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
        />
      ) : null}
    </div>
  );
}

"use client";

/**
 * The opening: a sealed object the guest pulls open with a finger (a thread, a ribbon, a seal).
 * The drag drives `--p` from 0 to 1; the culture's art reads it. Let go past halfway and it
 * finishes on its own; a plain tap or Enter opens it too, for elders and keyboards.
 * Shared by every design: keep identical across sites.
 */
import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export function Reveal({
  art,
  handle,
  hint,
  label,
  axis = "x",
  distance = 220,
  onOpen,
}: {
  /** The sealed object; style it with `var(--p)`. */
  art: ReactNode;
  /** What the finger grabs (thread end, ribbon tail, seal). */
  handle: ReactNode;
  hint: string;
  label: string;
  /** Drag direction: "x" right, "-x" left, "y" down, "-y" up. */
  axis?: "x" | "-x" | "y" | "-y";
  /** Pixels of drag for a full open. */
  distance?: number;
  onOpen: () => void;
}) {
  const [p, setP] = useState(0);
  const [done, setDone] = useState(false);
  const start = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const frame = useRef(0);

  const finish = (from: number) => {
    if (done) return;
    setDone(true);
    const t0 = performance.now();
    const dur = 700 * (1 - from) + 250;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      const eased = from + (1 - from) * (1 - Math.pow(1 - k, 3));
      setP(eased);
      if (k < 1) frame.current = requestAnimationFrame(step);
      else {
        navigator.vibrate?.(18);
        window.setTimeout(onOpen, 350);
      }
    };
    frame.current = requestAnimationFrame(step);
  };

  const along = (dx: number, dy: number) =>
    axis === "x" ? dx : axis === "-x" ? -dx : axis === "y" ? dy : -dy;

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (done) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY, moved: false };
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (!start.current || done) return;
    const d = along(e.clientX - start.current.x, e.clientY - start.current.y);
    if (Math.abs(d) > 6) start.current.moved = true;
    setP(Math.max(0, Math.min(1, d / distance)));
  };
  const up = () => {
    if (!start.current || done) return;
    const moved = start.current.moved;
    start.current = null;
    if (!moved || p > 0.45) finish(p);
    else setP(0);
  };

  return (
    <div className="reveal" style={{ "--p": p } as CSSProperties} data-past={p > 0.5 || undefined} data-done={done || undefined}>
      {art}
      <button
        type="button"
        className="reveal-handle"
        data-interactive
        aria-label={label}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => {
          start.current = null;
          if (!done) setP(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            finish(p);
          }
        }}
      >
        {handle}
      </button>
      <p className="reveal-hint" aria-hidden={p > 0.2 || undefined}>
        {hint}
      </p>
    </div>
  );
}

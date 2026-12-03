"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

export interface PetalHandle {
  /** One-shot burst (gate opening, RSVP sent). */
  burst: (opts?: { x?: number; y?: number; count?: number; scale?: number }) => void;
  /** Keep roughly `count` petals drifting down; 0 stops. */
  ambient: (count: number) => void;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  color: string;
  phase: number;
  vPhase: number;
  alpha: number;
  ambient: boolean;
}

/** Lightweight 2D-canvas petal system. Sleeps (no rAF) when nothing is on screen. */
export function PetalCanvas({ colors, ref }: { colors: string[]; ref?: Ref<PetalHandle> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const s = useRef({ petals: [] as Petal[], ambient: 0, raf: 0, last: 0, w: 0, h: 0, dpr: 1, reduced: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const st = s.current;
    st.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const resize = () => {
      st.dpr = Math.min(window.devicePixelRatio || 1, 2);
      st.w = window.innerWidth;
      st.h = window.innerHeight;
      canvas.width = Math.round(st.w * st.dpr);
      canvas.height = Math.round(st.h * st.dpr);
    };
    resize();
    window.addEventListener("resize", resize);
    const onHidden = () => {
      if (document.hidden && st.raf) {
        cancelAnimationFrame(st.raf);
        st.raf = 0;
        st.last = 0;
      } else if (!document.hidden && (st.petals.length || st.ambient)) {
        st.raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onHidden);
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
    // frame is stable for the component's life (reads everything from the ref)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const make = (x: number, y: number, ambient: boolean): Petal => ({
    x,
    y,
    vx: (Math.random() - 0.5) * (ambient ? 0.6 : 2),
    vy: ambient ? 0.5 + Math.random() * 0.7 : 0,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.08,
    size: ambient ? 5 + Math.random() * 5 : 5 + Math.random() * 7,
    color: colors[Math.floor(Math.random() * colors.length)],
    phase: Math.random() * Math.PI * 2,
    vPhase: 0.03 + Math.random() * 0.05,
    alpha: ambient ? 0.55 + Math.random() * 0.35 : 0.95,
    ambient,
  });

  function frame(t: number) {
    const st = s.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dt = Math.min(3, st.last ? (t - st.last) / 16.667 : 1);
    st.last = t;

    let ambientCount = 0;
    for (const p of st.petals) if (p.ambient) ambientCount++;
    if (ambientCount < st.ambient && Math.random() < 0.06 * dt) {
      st.petals.push(make(Math.random() * st.w, -16, true));
    }

    ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
    ctx.clearRect(0, 0, st.w, st.h);

    st.petals = st.petals.filter((p) => {
      if (p.ambient) {
        p.vy = Math.min(p.vy + 0.004 * dt, 1.25);
      } else {
        p.vy += 0.17 * dt;
        p.vx *= Math.pow(0.985, dt);
        p.vy *= Math.pow(0.985, dt);
        // burst petals fade out within about 3 seconds so they never sit over the names
        p.alpha *= Math.pow(0.985, dt);
      }
      p.phase += p.vPhase * dt;
      p.x += (p.vx + Math.sin(p.phase) * 0.55) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (p.y > st.h + 30 || p.x < -40 || p.x > st.w + 40 || p.alpha < 0.03) return false;

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(Math.max(0.18, Math.abs(Math.cos(p.phase))), 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = p.alpha * 0.3;
      ctx.fillStyle = "#fff6dc";
      ctx.beginPath();
      ctx.ellipse(-p.size * 0.25, -p.size * 0.12, p.size * 0.42, p.size * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    });

    if (st.petals.length || st.ambient) {
      st.raf = requestAnimationFrame(frame);
    } else {
      st.raf = 0;
      st.last = 0;
      ctx.clearRect(0, 0, st.w, st.h);
    }
  }

  const wake = () => {
    const st = s.current;
    if (!st.raf && !document.hidden) st.raf = requestAnimationFrame(frame);
  };

  useImperativeHandle(ref, () => ({
    burst({ x, y, count = 90, scale = 1 } = {}) {
      const st = s.current;
      if (st.reduced) return;
      const cx = x ?? st.w / 2;
      const cy = y ?? st.h * 0.55;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.35;
        const speed = 5 + Math.random() * 9;
        const p = make(cx, cy, false);
        p.size *= scale;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed;
        st.petals.push(p);
      }
      wake();
    },
    ambient(count) {
      const st = s.current;
      st.ambient = st.reduced ? 0 : count;
      wake();
    },
  }));

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[65] h-full w-full" />;
}

"use client";

/**
 * The guest's own story card (1080x1920 JPEG), drawn in the browser so every script shapes correctly,
 * then shared as an image to WhatsApp Status or Instagram, or saved.
 * Shared by every design: keep identical across sites.
 */
import { useEffect, useState } from "react";

export interface CardTheme {
  bg: string;
  ink: string;
  ink2: string;
  accent: string;
  /** CSS custom properties holding next/font family names, e.g. "--font-cormorant". */
  display: string;
  hand: string;
  local: string;
  photo: string;
}

export interface CardText {
  top: string;
  invited: string;
  name: string;
  role: string | null;
  couple: string;
  when: string;
  mark: string;
  /** Right-to-left script on the card (Urdu). */
  rtl?: boolean;
}

const W = 1080;
const H = 1920;

/** A next/font family without its metric fallback ("X Fallback" is a local Arial that would catch every script first). */
const family = (cssVar: string) =>
  getComputedStyle(document.documentElement)
    .getPropertyValue(cssVar)
    .split(",")
    .map((f) => f.trim())
    .filter((f) => f && !/Fallback/i.test(f))
    .join(", ") || "serif";

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Breaks text into lines that fit, then shrinks the size until it takes at most `maxLines`. */
function fitLines(ctx: CanvasRenderingContext2D, text: string, font: (size: number) => string, size: number, width: number, maxLines: number) {
  for (let s = size; s >= 28; s -= 4) {
    ctx.font = font(s);
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > width && line) {
        lines.push(line);
        line = w;
      } else line = test;
    }
    if (line) lines.push(line);
    if (lines.length <= maxLines) return { lines, size: s };
  }
  return { lines: [text], size: 28 };
}

export async function drawCard(theme: CardTheme, t: CardText): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.direction = t.rtl ? "rtl" : "ltr";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, H);

  // The picture fills the top half and fades into the ground.
  try {
    const img = await loadImage(theme.photo);
    const ph = 1040;
    const scale = Math.max(W / img.width, ph / img.height);
    const iw = img.width * scale;
    const ih = img.height * scale;
    // Tall photos would spill below the picture area: clip to it.
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, ph);
    ctx.clip();
    ctx.drawImage(img, (W - iw) / 2, (ph - ih) / 2, iw, ih);
    ctx.restore();
    const fade = ctx.createLinearGradient(0, 380, 0, ph);
    fade.addColorStop(0, "rgba(0,0,0,0)");
    fade.addColorStop(1, theme.bg);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, W, ph);
    const top = ctx.createLinearGradient(0, 0, 0, 300);
    top.addColorStop(0, "rgba(0,0,0,0.55)");
    top.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, W, 300);
  } catch {
    /* no picture: plain ground */
  }

  // Double rule border.
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 44, W - 88, H - 88);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(60, 60, W - 120, H - 120);

  const display = family(theme.display);
  const hand = family(theme.hand);
  const local = family(theme.local);
  const cx = W / 2;

  ctx.fillStyle = theme.accent;
  ctx.font = `44px ${local}`;
  ctx.fillText(t.top, cx, 170);

  let y = 1010;
  ctx.fillStyle = theme.ink2;
  ctx.font = `600 38px ${display}, ${local}`;
  ctx.fillText(t.invited, cx, y);

  y += 40;
  const nameFont = (s: number) => `${s}px ${hand}, ${local}`;
  const name = fitLines(ctx, t.name, nameFont, 112, W - 200, 2);
  ctx.fillStyle = theme.ink;
  ctx.font = nameFont(name.size);
  for (const line of name.lines) {
    y += name.size * 1.15;
    ctx.fillText(line, cx, y);
  }

  if (t.role) {
    y += 90;
    const role = fitLines(ctx, t.role, (s) => `italic 500 ${s}px ${display}, ${local}`, 56, W - 220, 2);
    ctx.fillStyle = theme.accent;
    ctx.font = `italic 500 ${role.size}px ${display}, ${local}`;
    for (const line of role.lines) {
      ctx.fillText(line, cx, y);
      y += role.size * 1.2;
    }
  }

  y = Math.max(y + 40, 1560);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 90, y - 60);
  ctx.lineTo(cx + 90, y - 60);
  ctx.stroke();

  ctx.fillStyle = theme.ink;
  ctx.font = `italic 600 76px ${display}, ${local}`;
  ctx.fillText(t.couple, cx, y + 20);
  ctx.fillStyle = theme.ink2;
  ctx.font = `40px ${display}, ${local}`;
  ctx.fillText(t.when, cx, y + 90);

  ctx.fillStyle = theme.ink2;
  ctx.globalAlpha = 0.7;
  ctx.font = `28px ${display}`;
  ctx.fillText(t.mark, cx, H - 96);
  ctx.globalAlpha = 1;

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/jpeg", 0.9));
}

/** Builds the card once the fonts are in, and returns a preview URL and the file. */
export function useCard(theme: CardTheme, text: CardText) {
  const [card, setCard] = useState<{ url: string; file: File } | null>(null);
  const key = JSON.stringify([theme, text]);

  useEffect(() => {
    let url = "";
    let live = true;
    drawCard(theme, text)
      .then((blob) => {
        if (!live) return;
        url = URL.createObjectURL(blob);
        setCard({ url, file: new File([blob], "my-invite.jpg", { type: "image/jpeg" }) });
      })
      .catch(() => {});
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
    // The key captures every input; the objects themselves are rebuilt each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return card;
}

/** Share the image where the phone allows it (WhatsApp, Instagram); otherwise download it. */
export async function shareCard(file: File, text: string) {
  const data = { files: [file], text };
  if (navigator.canShare?.(data)) {
    try {
      await navigator.share(data);
      return "shared" as const;
    } catch {
      return "cancelled" as const;
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return "saved" as const;
}

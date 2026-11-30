"use client";

import { useRef } from "react";
import { brand } from "@/config/brand";
import { Divider, Mandala } from "@/theme";
import { useReveals } from "../../hooks/useReveals";
import { useLang } from "../../lib/i18n";
import type { ResolvedWedding } from "../../types";

export function Footer({ wedding: w }: { wedding: ResolvedWedding }) {
  const root = useRef<HTMLElement>(null);
  const { t, pick } = useLang();
  useReveals(root);

  return (
    <footer ref={root} className="relative overflow-hidden px-6 pb-36 pt-28 text-center">
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 w-[min(150vw,860px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.06]"
        aria-hidden
      >
        <Mandala className="w-full text-gold" />
      </div>
      <p data-reveal className="relative pb-1 font-display text-[clamp(38px,9vw,68px)] italic leading-[1.15] text-gold-2">
        {pick(w.closing)}
      </p>
      <Divider className="relative mx-auto mt-8 w-40 text-gold" />
      <p data-reveal className="relative mt-8 text-[20px] text-ink-2">
        {pick(w.signOff)}
      </p>
      {w.couple.hashtag ? (
        <p data-reveal className="relative mt-4 text-[16px] text-gold">
          {w.couple.hashtag}
        </p>
      ) : null}
      {w.sample ? <p className="relative mx-auto mt-14 max-w-sm text-[14px] text-ink-3">{t("sampleNote")}</p> : null}
      <p className="relative mt-5 text-[13px] text-ink-3">
        {t("craftedBy")}{" "}
        {brand.url ? (
          <a className="text-gold-2 underline underline-offset-4" href={brand.url}>
            {brand.name}
          </a>
        ) : (
          <span className="text-gold-2">{brand.name}</span>
        )}
      </p>
    </footer>
  );
}

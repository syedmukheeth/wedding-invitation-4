"use client";

import { useRef } from "react";
import { Divider } from "@/theme";
import { useReveals } from "../../hooks/useReveals";
import { useLang } from "../../lib/i18n";
import { callName, fill, useVisitor } from "../../lib/visitor";
import type { ResolvedWedding } from "../../types";
import { SectionHeading } from "../SectionHeading";

export function Families({ wedding: w }: { wedding: ResolvedWedding }) {
  const root = useRef<HTMLElement>(null);
  const { t, pick } = useLang();
  const call = callName(useVisitor());
  useReveals(root);

  return (
    <section ref={root} className="relative px-6 py-24 text-center" aria-labelledby="families-title">
      <SectionHeading id="families-title" title={t("families")} />

      <p data-reveal className="mx-auto mt-8 max-w-[52ch] text-[19px] leading-relaxed text-ink-2">
        {pick(w.invitation)}
      </p>
      {w.blessings ? (
        <p data-reveal className="mx-auto mt-5 max-w-[52ch] text-[17px] italic leading-relaxed text-ink-3">
          {pick(w.blessings)}
        </p>
      ) : null}

      <div className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-2">
        {w.families.map((f) => (
          <div key={f.label.en} data-reveal className="family-panel px-7 pb-10 pt-16">
            <p className="text-[14px] text-gold">{pick(f.label)}</p>
            <p className="mt-4 text-[19px] leading-snug text-ink">{pick(f.parents)}</p>
            <Divider className="mx-auto my-5 w-24 text-gold/70" />
            <p className="pb-1 font-display text-[32px] italic leading-[1.15] text-gold-2">{pick(f.child)}</p>
          </div>
        ))}
      </div>

      {w.hosts ? (
        <div data-reveal className="mx-auto mt-14 max-w-xl">
          <p className="text-[14px] text-gold">{pick(w.hosts.label)}</p>
          <p className="mt-2 text-[18px] leading-relaxed text-ink-2">{pick(w.hosts.names)}</p>
        </div>
      ) : null}

      {w.kidsLine ? (
        <p data-reveal className="mx-auto mt-10 max-w-md text-[18px] italic text-ink-2">
          {pick(w.kidsLine)}
        </p>
      ) : null}

      {call ? (
        <p data-reveal className="mx-auto mt-14 max-w-[30ch] pb-1 font-display text-[clamp(28px,6.5vw,40px)] italic leading-[1.25] text-gold-2">
          {fill(t("presenceCall"), { call })}
        </p>
      ) : null}
    </section>
  );
}

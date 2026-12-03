"use client";

import { useRef } from "react";
import { InfoIcon } from "@/theme";
import { useReveals } from "../../hooks/useReveals";
import { useLang } from "../../lib/i18n";
import type { ResolvedWedding } from "../../types";
import { SectionHeading } from "../SectionHeading";

/** Practical details as a ruled list, not cards. */
export function Info({ wedding: w }: { wedding: ResolvedWedding }) {
  const root = useRef<HTMLElement>(null);
  const { t, pick } = useLang();
  useReveals(root);

  if (!w.info.length) return null;

  return (
    <section ref={root} className="relative px-6 py-24" aria-labelledby="info-title">
      <SectionHeading id="info-title" title={t("plan")} />
      <dl className="mx-auto mt-14 grid max-w-4xl gap-x-12 md:grid-cols-2">
        {w.info.map((c) => (
          <div key={c.title.en} data-reveal className="flex gap-5 border-t border-gold/20 py-7">
            <InfoIcon name={c.icon} className="mt-1 h-6 w-6 shrink-0 text-gold" />
            <div>
              <dt className="pb-1 display text-[25px] leading-[1.15] text-ink">{pick(c.title)}</dt>
              <dd className="mt-1 text-[17px] leading-relaxed text-ink-2">
                {pick(c.body)}
                {c.link ? (
                  <a
                    className="mt-1 flex min-h-11 w-fit items-center text-gold underline underline-offset-4"
                    href={c.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {pick(c.link.label)}
                  </a>
                ) : null}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}

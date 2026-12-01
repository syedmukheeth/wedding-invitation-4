"use client";

import { useEffect, useState } from "react";
import { countdownParts } from "../lib/dates";
import { useLang } from "../lib/i18n";
import type { UIKey } from "../lib/ui-strings";

const CELLS: UIKey[] = ["days", "hours", "minutes", "seconds"];

/** Renders placeholders on the server, live numbers after mount (no hydration mismatch). */
export function Countdown({ target }: { target: string }) {
  const { t } = useLang();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const first = window.setTimeout(() => setNow(Date.now()), 0);
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  const parts = now === null ? null : countdownParts(target, now);

  if (parts?.done) {
    return <p className="font-display text-2xl italic text-gold-2">{t("celebrating")}</p>;
  }

  return (
    <div className="countdown" role="timer" aria-live="off">
      {CELLS.map((key) => {
        const value = parts ? parts[key as "days" | "hours" | "minutes" | "seconds"] : null;
        return (
          <div key={key} className="countdown-cell">
            <span className="countdown-num">{value === null ? "··" : String(value).padStart(2, "0")}</span>
            <span className="countdown-label">{t(key)}</span>
          </div>
        );
      })}
    </div>
  );
}

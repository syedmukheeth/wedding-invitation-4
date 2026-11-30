import { UI } from "../lib/ui-strings";

const LANGS = ["en", "hi", "te", "ur"] as const;

/**
 * "Dear Sharma Family" in every language; CSS shows the active one (see `.l` rules in globals.css).
 * Server-safe (no hooks): rendered by the page inside <Suspense> because it reads searchParams.
 */
export function GuestLine({ name, pending = false }: { name: string | null; pending?: boolean }) {
  return (
    <span className={pending ? "guest-line opacity-0" : "guest-line"} aria-hidden={pending || undefined}>
      {LANGS.map((l) => (
        <span key={l} lang={l} className={`l l-${l}`}>
          {UI.dear[l]} {name ?? UI.defaultGuest[l]}
        </span>
      ))}
    </span>
  );
}

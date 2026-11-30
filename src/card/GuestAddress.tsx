import { CARD_LANGS, S, addressLine } from "@/card-site/strings";
import type { Lang, Localized } from "@/engine/types";

/**
 * The envelope address, written the way each culture writes it by hand (see `addressLine` in `@/card-site/strings`).
 * Server-safe; CSS shows the active language. Shared by every design: keep identical across sites.
 */
export function GuestAddress({ name, family, pending = false }: { name: string | null; family: boolean; pending?: boolean }) {
  return (
    <span className={pending ? "addr opacity-0" : "addr"} aria-hidden={pending || undefined}>
      {(CARD_LANGS as readonly Lang[]).map((l) => (
        <span key={l} lang={l} className={`l l-${l}`} dir={l === "ur" ? "rtl" : undefined}>
          <span className="addr-to">{(S.to as Localized)[l] ?? S.to.en}</span>
          <span className="addr-name">{addressLine(name, family, l)}</span>
        </span>
      ))}
    </span>
  );
}

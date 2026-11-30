/**
 * Guest personalisation: `?to=Sharma%20Family` (or `?to=Sharma+Family`).
 * React escapes output; this only trims, strips control/markup characters and caps length.
 */
export function sanitizeGuest(raw: unknown): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string") return null;
  const cleaned = value
    .normalize("NFC")
    .replace(/[\u0000-\u001F\u007F<>{}[\]`$\\]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
  return cleaned.length > 0 ? cleaned : null;
}

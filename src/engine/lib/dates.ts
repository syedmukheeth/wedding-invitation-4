import type { Lang, ResolvedEvent, ResolvedWedding, WeddingConfig } from "../types";

/*
 * All date text is formatted by hand (not Intl) so server and browser output
 * is byte-identical: Intl differs between ICU builds and breaks hydration.
 */

const pad = (n: number) => String(n).padStart(2, "0");

/** Calendar maths on "YYYY-MM-DD" strings, in UTC so it never drifts with the viewer's zone. */
export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export const toISO = (date: string, time: string, offset: string) => `${date}T${time}:00${offset}`;

/** Turns the config into concrete dates. `now` only matters in demo (rolling) mode. */
export function resolveWedding(cfg: WeddingConfig, now: Date): ResolvedWedding {
  const weddingDate = cfg.rollingDaysAhead
    ? addDays(now.toISOString().slice(0, 10), cfg.rollingDaysAhead)
    : cfg.weddingDate;

  const events: ResolvedEvent[] = cfg.events.map((e) => {
    const date = addDays(weddingDate, e.dayOffset);
    const startISO = toISO(date, e.start, cfg.utcOffset);
    const endISO = e.end
      ? toISO(toMinutes(e.end) <= toMinutes(e.start) ? addDays(date, 1) : date, e.end, cfg.utcOffset)
      : new Date(Date.parse(startISO) + 3 * 60 * 60 * 1000).toISOString();
    const highlightISO = e.highlight
      ? toISO(
          toMinutes(e.highlight.time) < toMinutes(e.start) ? addDays(date, 1) : date,
          e.highlight.time,
          cfg.utcOffset,
        )
      : undefined;
    return { ...e, date, startISO, endISO, highlightISO };
  });

  const main = events.find((e) => e.dayOffset === 0) ?? events[0];
  return {
    ...cfg,
    weddingDate,
    events,
    mainISO: main.highlightISO ?? main.startISO,
    rsvpDeadline: cfg.rsvp.deadlineDaysBefore
      ? addDays(weddingDate, -cfg.rsvp.deadlineDaysBefore)
      : undefined,
  };
}

const MONTHS: Record<Lang, string[]> = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  hi: ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
  te: ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జులై", "ఆగస్టు", "సెప్టెంబరు", "అక్టోబరు", "నవంబరు", "డిసెంబరు"],
  ur: ["جنوری", "فروری", "مارچ", "اپریل", "مئی", "جون", "جولائی", "اگست", "ستمبر", "اکتوبر", "نومبر", "دسمبر"],
};

const WEEKDAYS: Record<Lang, string[]> = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  hi: ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"],
  te: ["ఆదివారం", "సోమవారం", "మంగళవారం", "బుధవారం", "గురువారం", "శుక్రవారం", "శనివారం"],
  ur: ["اتوار", "پیر", "منگل", "بدھ", "جمعرات", "جمعہ", "ہفتہ"],
};

export function dateParts(date: string, lang: Lang) {
  const [y, m, d] = date.split("-").map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return { year: String(y), month: MONTHS[lang][m - 1], day: String(d), weekday: WEEKDAYS[lang][wd] };
}

export function formatDate(date: string, lang: Lang, opts: { weekday?: boolean } = {}) {
  const p = dateParts(date, lang);
  const core = `${p.day} ${p.month} ${p.year}`;
  return opts.weekday ? `${p.weekday}${lang === "ur" ? "، " : ", "}${core}` : core;
}

const PERIOD: Record<Lang, (h: number) => string> = {
  en: (h) => (h < 12 ? "AM" : "PM"),
  hi: (h) => (h < 4 ? "रात" : h < 12 ? "सुबह" : h < 16 ? "दोपहर" : h < 20 ? "शाम" : "रात"),
  te: (h) =>
    h < 3 ? "రాత్రి" : h < 6 ? "తెల్లవారుజామున" : h < 12 ? "ఉదయం" : h < 16 ? "మధ్యాహ్నం" : h < 19 ? "సాయంత్రం" : "రాత్రి",
  ur: (h) => (h < 4 ? "رات" : h < 12 ? "صبح" : h < 16 ? "دوپہر" : h < 20 ? "شام" : "رات"),
};

/** "21:41" → "9:41 PM" / "रात 9:41" / "రాత్రి 9:41" */
export function formatTime(time: string, lang: Lang) {
  const [h, m] = time.split(":").map(Number);
  const hm = `${((h + 11) % 12) + 1}:${pad(m)}`;
  return lang === "en" ? `${hm} ${PERIOD.en(h)}` : `${PERIOD[lang](h)} ${hm}`;
}

/** "8:00 PM to 12:30 AM" / "शाम 8:00 से रात 12:30 तक". Words, never dashes. */
export function formatTimeRange(start: string, end: string | undefined, lang: Lang) {
  const a = formatTime(start, lang);
  if (!end) return a;
  const b = formatTime(end, lang);
  switch (lang) {
    case "hi":
      return `${a} से ${b} तक`;
    case "te":
      return `${a} నుండి ${b} వరకు`;
    case "ur":
      return `${a} سے ${b} تک`;
    default:
      return `${a} to ${b}`;
  }
}

/*
 * Client-only helpers (call after mount): they depend on the browser's ICU data
 * or time zone, so rendering them on the server would break hydration.
 */

/** Hijri (Umm al-Qura) date for a "YYYY-MM-DD" day, e.g. "13 Shaʻban 1448 AH". Moon sighting can shift it by a day. */
export function hijriDate(date: string, lang: Lang) {
  const locale = lang === "ur" ? "ur-u-ca-islamic-umalqura-nu-latn" : "en-u-ca-islamic-umalqura";
  try {
    return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
      new Date(`${date}T12:00:00Z`),
    );
  } catch {
    return "";
  }
}

/**
 * The guest's own time zone, or null when their clock reads the same as the venue's.
 * Compares wall-clock time, not zone names, so aliases like Asia/Calcutta match Asia/Kolkata.
 */
export function guestZone(venueZone: string, at: Date = new Date()) {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!zone) return null;
    const wall = (z: string) =>
      new Intl.DateTimeFormat("en-US", { timeZone: z, day: "numeric", hour: "numeric", minute: "numeric", hour12: false }).format(at);
    return wall(zone) === wall(venueZone) ? null : zone;
  } catch {
    return null;
  }
}

/** "Sat, Feb 6, 5:30 AM" in a given IANA zone. */
export function timeInZone(iso: string, zone: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: zone,
  }).format(new Date(iso));
}

/** "Toronto" from "America/Toronto". */
export const zoneCity = (zone: string) => zone.split("/").pop()?.replace(/_/g, " ") ?? zone;

export function countdownParts(targetISO: string, nowMs: number) {
  const target = Date.parse(targetISO);
  let s = Math.max(0, Math.floor((target - nowMs) / 1000));
  const days = Math.floor(s / 86400);
  s -= days * 86400;
  const hours = Math.floor(s / 3600);
  s -= hours * 3600;
  const minutes = Math.floor(s / 60);
  return { days, hours, minutes, seconds: s - minutes * 60, done: target <= nowMs };
}

/** "20270210T161100Z" */
export function utcStamp(input: string | Date) {
  const d = typeof input === "string" ? new Date(input) : input;
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
}

const eventTitle = (w: ResolvedWedding, e: ResolvedEvent) =>
  `${e.name.en} · ${w.couple.a.short.en} & ${w.couple.b.short.en}`;

const eventDetails = (e: ResolvedEvent) =>
  [e.dressCode ? `Dress code: ${e.dressCode.en}` : "", e.venue.mapsUrl].filter(Boolean).join("\n");

export function googleCalendarUrl(w: ResolvedWedding, e: ResolvedEvent) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: eventTitle(w, e),
    dates: `${utcStamp(e.startISO)}/${utcStamp(e.endISO)}`,
    details: eventDetails(e),
    location: `${e.venue.name.en}, ${e.venue.address.en}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

const icsEscape = (s: string) =>
  s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");

/** RFC 5545 line folding (75 chars; content here is ASCII). */
function fold(line: string) {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = ` ${rest.slice(74)}`;
  }
  out.push(rest);
  return out.join("\r\n");
}

export function buildICS(w: ResolvedWedding, e: ResolvedEvent, now: Date) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Invite//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${w.id}-${e.id}@wedding-invite`,
    `DTSTAMP:${utcStamp(now)}`,
    `DTSTART:${utcStamp(e.startISO)}`,
    `DTEND:${utcStamp(e.endISO)}`,
    `SUMMARY:${icsEscape(eventTitle(w, e))}`,
    `LOCATION:${icsEscape(`${e.venue.name.en}, ${e.venue.address.en}`)}`,
    `DESCRIPTION:${icsEscape(eventDetails(e))}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(fold).join("\r\n")}\r\n`;
}

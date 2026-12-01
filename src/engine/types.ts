/**
 * Wedding invite engine: content types.
 * Every site has one `WeddingConfig` in src/content/wedding.ts.
 * The engine resolves it into concrete dates (`ResolvedWedding`) at render time.
 */

export type Lang = "en" | "hi" | "te" | "ur";

/** Text in every language the invite supports. English is always required. */
export type Localized = { en: string } & Partial<Record<Exclude<Lang, "en">, string>>;

export interface ImageAsset {
  src: string;
  alt: Localized;
  width: number;
  height: number;
  /** CSS object-position, e.g. "50% 30%". */
  focus?: string;
}

export interface Person {
  /** Short name used in big headings: "Aditya". */
  short: Localized;
  /** Full name with traditional prefix: "Chi. Aditya Singh Rathore". */
  full: Localized;
}

export interface Venue {
  name: Localized;
  address: Localized;
  mapsUrl: string;
}

export type EventIconName =
  | "haldi"
  | "mehendi"
  | "sangeet"
  | "wedding"
  | "reception"
  | "nikah"
  | "walima"
  | "church"
  | "brunch"
  | "ceremony";

/** A short muted loop that plays behind a scene (720p, about 8 s), with its still frame. */
export interface Clip {
  src: string;
  poster: string;
  /** CSS object-position for both. */
  focus?: string;
}

/** One moment inside a function, in order: "Varmala", "Saat Phere". */
export interface EventStep {
  name: Localized;
  what: Localized;
  time?: string;
}

export interface WeddingEvent {
  id: string;
  name: Localized;
  /** Days relative to the wedding day (0 = wedding day, -1 = the day before). */
  dayOffset: number;
  /** Local start time "HH:mm" (24h) in the venue's time zone. */
  start: string;
  /** Local end time "HH:mm". Earlier than `start` means it ends the next day. */
  end?: string;
  venue: Venue;
  dressCode?: Localized;
  /** Dress-code colour shown as a small swatch (content, not UI accent). */
  swatch?: string;
  icon: EventIconName;
  image?: ImageAsset;
  note?: Localized;
  /** A key moment inside the event, e.g. the phera muhurat. */
  highlight?: { label: Localized; time: string };
  /** What happens at this function, in one or two plain sentences. */
  what?: Localized;
  /** What the guest does there: "Wear yellow; you will be putting haldi on the groom too." */
  yourPart?: Localized;
  /** Footage behind the chapter; falls back to `image`. */
  clip?: Clip;
  /** The order of the ceremony, for the main function. */
  steps?: EventStep[];
  /** The signature ritual scene plays right after this chapter. */
  signature?: boolean;
}

export interface Portrait {
  role: Localized;
  name: Localized;
  line: Localized;
  image: ImageAsset;
}

export interface Milestone {
  /** Year label, or "{wedding}" to print the wedding year. */
  year: string;
  text: Localized;
}

export type InfoIconName = "plane" | "hotel" | "weather" | "dress" | "gift" | "car" | "info";

export interface InfoCard {
  icon: InfoIconName;
  title: Localized;
  body: Localized;
  link?: { label: Localized; href: string };
}

export interface FamilySide {
  label: Localized;
  parents: Localized;
  child: Localized;
}

/** Theme-specific sequence content, e.g. the seven pheras. */
export interface Vow {
  title: Localized;
  text: Localized;
}

export interface WeddingConfig {
  id: string;
  /** Shows the "Sample invitation" badge and disclaimer. */
  sample?: boolean;
  /** The first language is the default. */
  languages: Lang[];
  /** IANA zone and fixed UTC offset of the venue. */
  timeZone: string;
  utcOffset: string;
  tzLabel: string;
  /** Wedding day "YYYY-MM-DD". Ignored when `rollingDaysAhead` is set. */
  weddingDate: string;
  /** Demo mode: the wedding day is always this many days from today. */
  rollingDaysAhead?: number;
  couple: { a: Person; b: Person; hashtag?: string };
  invocation?: { line: string; sub?: string };
  /** Full-bleed photograph behind the hero. */
  heroImage: ImageAsset;
  /** Footage behind the hero names. */
  heroClip?: Clip;
  /** Footage behind the invocation scene. */
  preludeClip?: Clip;
  /** Prelude text for weddings without a Sanskrit or Arabic invocation (a verse). */
  prelude?: { line: Localized; sub?: Localized };
  city: Localized;
  /** Families section opening paragraph. */
  invitation: Localized;
  blessings?: Localized;
  families: FamilySide[];
  hosts?: { label: Localized; names: Localized };
  kidsLine?: Localized;
  portraits: Portrait[];
  milestones: Milestone[];
  vows?: Vow[];
  signatureImage?: ImageAsset;
  events: WeddingEvent[];
  gallery: ImageAsset[];
  info: InfoCard[];
  rsvp: { enabled: boolean; deadlineDaysBefore?: number; maxGuests: number };
  closing: Localized;
  signOff: Localized;
  music?: { src: string; title: string; credit: string };
}

export interface ResolvedEvent extends WeddingEvent {
  /** "YYYY-MM-DD" */
  date: string;
  startISO: string;
  endISO: string;
  highlightISO?: string;
}

export interface ResolvedWedding extends Omit<WeddingConfig, "events"> {
  events: ResolvedEvent[];
  /** The instant the countdown targets (main ceremony or its muhurat). */
  mainISO: string;
  /** "YYYY-MM-DD" */
  rsvpDeadline?: string;
}

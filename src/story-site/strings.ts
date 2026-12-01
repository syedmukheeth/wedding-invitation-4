import type { ImageAsset, Lang, Localized } from "@/engine/types";
import type { CardTheme } from "@/story/ShareCard";

/**
 * Design 4 story wording (Telugu wedding, Hyderabad), sent by the bride's family.
 * Slots: {call} = what the family calls the guest ("Mavayya garu"), {name}, {seats}, {time}.
 * Every Telugu line needs a native proofread before client delivery.
 */
export const S = {
  largeText: { en: "Large text", te: "పెద్ద అక్షరాలు" },
  /** Label of the language switch, keyed by the language it switches TO. */
  switchTo: { en: "English", te: "తెలుగు" } as Partial<Record<Lang, string>>,

  // The reveal.
  to: { en: "To", te: "ప్రియమైన" },
  withFamily: { en: "{name} and family", te: "{name} కుటుంబ సమేతముగా" },
  everyone: { en: "Our family and friends", te: "బంధుమిత్రులు" },
  pull: { en: "Pull the jasmine to open", te: "మల్లెల దండ లాగి తెరవండి" },
  open: { en: "Open your Subhalekha", te: "మీ శుభలేఖ తెరవండి" },

  // Frame labels.
  f: {
    forYou: { en: "For you", te: "మీ కోసం" },
    elder: { en: "Ammamma", te: "అమ్మమ్మ" },
    memory: { en: "You were there", te: "మీరు ఉన్నారు" },
    story: { en: "Our story", te: "మా కథ" },
    invocation: { en: "Subhalekha", te: "శుభలేఖ" },
    families: { en: "The families", te: "కుటుంబాలు" },
    role: { en: "Your role", te: "మీ బాధ్యత" },
    seat: { en: "Your seat", te: "మీ స్థానం" },
    card: { en: "Your card", te: "మీ కార్డు" },
    blessing: { en: "Your blessing", te: "మీ ఆశీస్సులు" },
    end: { en: "With love", te: "ప్రేమతో" },
  },

  forYouCall: { en: "{call}, this one is for you.", te: "{call}, ఈ శుభలేఖ మీ కోసమే." },
  forYouPlain: { en: "This one is for you.", te: "ఈ శుభలేఖ మీ కోసమే." },
  forYouSub: { en: "Karthik and Sravya are getting married.", te: "కార్తీక్, శ్రావ్యల వివాహం." },

  // The eldest of the family. Replace `audio` with a real recording; never a synthetic voice.
  elder: {
    who: { en: "Ammamma", te: "అమ్మమ్మ" },
    name: { en: "Smt. Kamala garu", te: "శ్రీమతి కమల గారు" },
    line: {
      en: "Our Sravya's wedding is fixed. Come with the whole family and bless her with your own hands. The mandapam is not full without you.",
      te: "మా శ్రావ్య పెళ్లి కుదిరింది. కుటుంబమంతా కలిసి వచ్చి మీ చేతులతో అక్షింతలు వేసి ఆశీర్వదించండి. మీరు లేకుండా మండపం నిండదు.",
    },
    audio: undefined as string | undefined,
  },

  memoryDefault: {
    en: "Every festival photo of ours has you in it. The most important one is still to be taken.",
    te: "మా ప్రతి పండుగ ఫోటోలో మీరు ఉన్నారు. అసలైన ఫోటో ఇంకా తీయాల్సి ఉంది.",
  },
  memorySub: { en: "Come, be in it.", te: "రండి, అందులో ఉండండి." },

  storyTitle: { en: "How it began", te: "ఎలా మొదలైంది" },

  deity: "|| శ్రీ వేంకటేశ్వర ప్రసన్న ||",
  heading: { en: "Subhalekha", te: "శుభలేఖ" },
  sumuhurtham: { en: "Sumuhurtham", te: "సుముహూర్తం" },
  daughterOf: { en: "daughter of", te: "దంపతుల కుమార్తె" },
  sonOf: { en: "son of", te: "దంపతుల కుమారుడు" },
  requestCall: { en: "Come with your whole family and bless the couple, {call}.", te: "{call}, సకుటుంబ సపరివార సమేతంగా విచ్చేసి వధూవరులను ఆశీర్వదించవలసిందిగా ప్రార్థన." },
  request: { en: "Come with your whole family and bless the couple.", te: "సకుటుంబ సపరివార సమేతంగా విచ్చేసి వధూవరులను ఆశీర్వదించవలసిందిగా ప్రార్థన." },

  roleTitle: { en: "Your official title", te: "మీ అధికారిక బాధ్యత" },
  roleSub: { en: "Duties begin on {date}. No leave sanctioned.", te: "{date} నుండి బాధ్యతలు. సెలవు లేదు." },

  eventCall: { en: "{call}, we begin at {time}.", te: "{call}, {time} నుండి మీ కోసం ఎదురుచూస్తాం." },
  eventPlain: { en: "We begin at {time}.", te: "{time} నుండి మీ కోసం ఎదురుచూస్తాం." },

  seatsKept: { en: "{call}, we have kept {seats} seats for you.", te: "{call}, మీ కోసం {seats} స్థానాలు ఉంచాము." },
  seatKept: { en: "{call}, we have kept a seat for you.", te: "{call}, మీ కోసం ఒక స్థానం ఉంచాము." },
  seatsPlain: { en: "We have kept {seats} seats for you.", te: "మీ కోసం {seats} స్థానాలు ఉంచాము." },
  seatYes: { en: "Talambralu for you. See you in Hyderabad.", te: "మీ కోసం తలంబ్రాలు. హైదరాబాద్‌లో కలుద్దాం." },

  cardTitle: { en: "We made this for you to post.", te: "ఇది మీ కోసం, అందరికీ చూపించడానికి." },
  invited: { en: "I'M INVITED", te: "నాకు ఆహ్వానం అందింది" },
  share: { en: "Post to your status", te: "స్టేటస్‌లో పెట్టండి" },
  save: { en: "Save image", te: "ఫోటో సేవ్ చేయండి" },
  saved: { en: "Saved", te: "సేవ్ అయింది" },

  blessingTitle: { en: "Leave them a blessing", te: "ఆశీర్వదించండి" },
  blessingPrompt: {
    en: "One blessing for Karthik and Sravya's new home.",
    te: "కార్తీక్, శ్రావ్యల కొత్త జీవితానికి మీ ఒక్క ఆశీర్వాదం.",
  },
  record: { en: "Record your voice", te: "మీ గొంతుతో" },
  stop: { en: "Stop", te: "ఆపండి" },
  again: { en: "Record again", te: "మళ్ళీ" },
  orType: { en: "Or write it", te: "లేదా రాయండి" },
  sendBlessing: { en: "Send blessing", te: "ఆశీస్సులు పంపండి" },
  blessingThanks: {
    en: "Thank you. Every blessing will play for them at the reception.",
    te: "ధన్యవాదాలు. ప్రతి ఆశీర్వాదం రిసెప్షన్‌లో వారికి వినిపిస్తాం.",
  },

  replay: { en: "Watch again", te: "మళ్ళీ చూడండి" },
  madeBy: { en: "Made with love by {brand}", te: "{brand} ప్రేమతో రూపొందించింది" },
} satisfies Record<string, unknown>;

/** Titles by relation, for samples when the family has not chosen one. */
export function defaultRole(relation: string | null): Localized {
  const r = (relation ?? "").toLowerCase();
  if (/tatayya|thatha|ammamma|nanamma|నానమ్మ|అమ్మమ్మ|తాతయ్య|తాత/.test(r))
    return { en: "Chief Akshintalu Officer", te: "అక్షింతల ముఖ్య అధికారి" };
  if (/mama|mavayya|మామ|మావయ్య/.test(r)) return { en: "Bearer of the Bride's Basket", te: "పెళ్లికూతురి గంప మోసే మావయ్య" };
  if (/atta|pinni|babai|peddamma|pedanana|అత్త|పిన్ని|బాబాయ్|పెద్దమ్మ/.test(r))
    return { en: "VIP of the Kalyanam", te: "కల్యాణ విశిష్ట అతిథి" };
  if (/anna|akka|bava|vadina|cousin|friend|అన్న|అక్క|బావ|వదిన|స్నేహితు/.test(r))
    return { en: "Chief Talambralu Thrower", te: "తలంబ్రాల ముఖ్య అధికారి" };
  return { en: "Guest of Honour", te: "గౌరవ అతిథి" };
}

const photo = (src: string, focus = "50% 50%", width = 1400, height = 1050): ImageAsset => ({
  src: `/photos/${src}`,
  alt: { en: "" },
  width,
  height,
  focus,
});

/** Pictures by frame: kanchi silk, jasmine, ikat and pearls. */
export const PICS = {
  forYou: photo("jasmine.webp", "50% 50%", 1400, 934),
  elder: photo("ikat-pearls.webp", "50% 50%"),
  album: [photo("silk.webp", "50% 40%", 1000, 1334), photo("jasmine.webp", "40% 50%", 1400, 934), photo("ikat-pearls.webp", "60% 50%")],
  story: [photo("ikat-pearls.webp", "30% 50%"), photo("jasmine.webp", "60% 50%", 1400, 934), photo("silk.webp", "50% 70%", 1000, 1334), photo("jasmine.webp", "30% 50%", 1400, 934)],
  invocation: photo("silk.webp", "50% 40%", 1000, 1334),
  blessing: photo("jasmine.webp", "50% 50%", 1400, 934),
  end: photo("silk.webp", "50% 30%", 1000, 1334),
  /** Fallbacks for functions without their own photo. */
  events: {
    pellikuthuru: photo("silk.webp", "50% 50%", 1000, 1334),
    sangeet: photo("ikat-pearls.webp", "50% 50%"),
    reception: photo("silk.webp", "50% 80%", 1000, 1334),
  } as Record<string, ImageAsset>,
};

export const CARD_THEME: CardTheme = {
  bg: "#1d1712",
  ink: "#f6eedb",
  ink2: "#d6c9ad",
  accent: "#e8b634",
  display: "--font-ramaraja",
  hand: "--font-kalam",
  local: "--font-gurajada",
  photo: "/photos/silk.webp",
};

/** The card's top line. */
export const CARD_TOP = "శుభలేఖ";

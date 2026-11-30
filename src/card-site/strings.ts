import type { Lang, Localized } from "@/engine/types";

/**
 * Design 4 card wording: the Telugu Subhalekha, printed by the bride's family
 * (see wedding-culture-guide, telugu.md, "Card anatomy"). Every Telugu line needs a native proofread.
 */
export const CARD_LANGS = ["en", "te"] as const satisfies readonly Lang[];

export const S = {
  leaves: [
    { en: "Subhalekha", te: "శుభలేఖ" },
    { en: "Functions", te: "వేడుకలు" },
    { en: "Sumuhurtham", te: "సుముహూర్తం" },
    { en: "For you", te: "మీ కోసం" },
  ],
  to: { en: "To", te: "ప్రియమైన" },
  open: { en: "Open the Subhalekha", te: "శుభలేఖ తెరవండి" },
  with: { en: "with", te: "తో" },
  largeText: { en: "Large text", te: "పెద్ద అక్షరాలు" },
  travel: { en: "Travel and stay", te: "ప్రయాణం మరియు బస" },
  turn: { en: "Turn the page", te: "పేజీ తిప్పండి" },
  /** Label of the language switch, keyed by the language it switches TO. */
  switchTo: { en: "English", te: "తెలుగు" } as Partial<Record<Lang, string>>,

  deity: "|| శ్రీ వేంకటేశ్వర ప్రసన్న ||",
  heading: { en: "Subhalekha", te: "శుభలేఖ" },
  daughterOf: { en: "daughter of", te: "దంపతుల కుమార్తె" },
  sonOf: { en: "son of", te: "దంపతుల కుమారుడు" },
  wedding: { en: "are to be married", te: "ల వివాహ మహోత్సవము" },
  atMuhurtham: { en: "at the sumuhurtham", te: "సుముహూర్తమున జరుగును" },
  venue: { en: "Venue", te: "వేదిక" },
  request: {
    en: "We pray that you come with your whole family and bless the new couple.",
    te: "తమరు సకుటుంబ సపరివార సమేతంగా విచ్చేసి నూతన వధూవరులను ఆశీర్వదించవలసిందిగా ప్రార్థన.",
  },

  momentsIntro: {
    en: "Three moments at the sumuhurtham, the exact time the priest has fixed.",
    te: "పురోహితులు నిర్ణయించిన సుముహూర్తంలో మూడు ఘట్టాలు.",
  },
  moments: [
    {
      title: { en: "Jeelakarra bellam", te: "జీలకర్ర బెల్లం" },
      text: {
        en: "A paste of cumin and jaggery placed on each other's heads at the muhurtham: together through the bitter and the sweet.",
        te: "ముహూర్త సమయంలో వధూవరులు ఒకరి తలపై ఒకరు జీలకర్ర బెల్లం ఉంచుతారు.",
      },
    },
    {
      title: { en: "Mangalya dharana", te: "మాంగల్య ధారణ" },
      text: {
        en: "The groom ties the mangalasutram with three knots.",
        te: "వరుడు మూడు ముళ్ళతో మాంగల్యధారణ చేస్తాడు.",
      },
    },
    {
      title: { en: "Talambralu", te: "తలంబ్రాలు" },
      text: {
        en: "Rice mixed with turmeric, and pearls, showered over each other, and over them by every guest.",
        te: "పసుపు కలిపిన బియ్యం, ముత్యాలు వధూవరులు ఒకరిపై ఒకరు పోసుకుంటారు.",
      },
    },
  ],
  throwRice: { en: "Throw talambralu", te: "తలంబ్రాలు వేయండి" },
} satisfies Record<string, string | Localized | Localized[] | Partial<Record<Lang, string>> | { title: Localized; text: Localized }[]>;

/** "Rao garu and family" / "Rao గారు కుటుంబ సమేతముగా". */
export function addressLine(name: string | null, family: boolean, lang: Lang) {
  if (!name) return lang === "te" ? "బంధుమిత్రులు" : "Family and friends";
  if (lang === "te") return family ? `${name} గారు కుటుంబ సమేతముగా` : `${name} గారికి`;
  return family ? `${name} garu and family` : `${name} garu`;
}

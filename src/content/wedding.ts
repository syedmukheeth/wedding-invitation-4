import type { WeddingConfig } from "@/engine/types";

/*
 * Design 4 sample: a Telugu wedding in Hyderabad.
 * Fictional couple and families; photographs from Unsplash (see CREDITS.md).
 * Telugu text follows the wedding-culture-guide and needs a native-speaker proofread
 * before this layout is sold to a client. Tithi, nakshatram and lagnam are left out on
 * purpose: they come from the family priest's letter, never from us.
 */

const MAPS = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const CONVENTION = { en: "Gachibowli, Hyderabad", te: "గచ్చిబౌలి, హైదరాబాద్" };
const CONVENTION_MAPS = MAPS("Gachibowli Hyderabad");

export const wedding: WeddingConfig = {
  id: "karthik-weds-sravya",
  sample: true,
  languages: ["en", "te"],
  timeZone: "Asia/Kolkata",
  utcOffset: "+05:30",
  tzLabel: "IST",
  weddingDate: "2027-02-21",

  couple: {
    a: { short: { en: "Karthik", te: "కార్తీక్" }, full: { en: "Chi. Karthik Vemuri", te: "చి. వేమూరి కార్తీక్" } },
    b: { short: { en: "Sravya", te: "శ్రావ్య" }, full: { en: "Chi. La. Sau. Sravya Mullapudi", te: "చి. ల. సౌ. ముళ్ళపూడి శ్రావ్య" } },
    hashtag: "#KarthikWedsSravya",
  },

  invocation: { line: "శ్రీరస్తు శుభమస్తు అవిఘ్నమస్తు" },

  heroImage: {
    src: "/photos/silk.webp",
    alt: { en: "Red silk with a gold zari border", te: "బంగారు జరీ అంచు ఉన్న ఎర్రని పట్టు" },
    width: 1000,
    height: 1334,
    focus: "50% 40%",
  },
  city: { en: "Hyderabad", te: "హైదరాబాద్" },

  invitation: {
    en: "The Vemuri and Mullapudi families request you to come with your whole family and bless the couple.",
    te: "తమరు సకుటుంబ సపరివార సమేతంగా విచ్చేసి వధూవరులను ఆశీర్వదించవలసిందిగా కోరుచున్నాము.",
  },
  blessings: {
    en: "With the blessings of Sri Vemuri Venkateswarlu garu and Smt. Kamala garu",
    te: "శ్రీ వేమూరి వెంకటేశ్వర్లు గారు & శ్రీమతి కమల గారు దంపతుల ఆశీస్సులతో",
  },
  families: [
    {
      label: { en: "The groom’s family", te: "వరుని కుటుంబం" },
      parents: {
        en: "Sri Vemuri Rama Rao garu and Smt. Padmavathi garu",
        te: "శ్రీ వేమూరి రామారావు గారు & శ్రీమతి పద్మావతి గారు దంపతులు",
      },
      child: { en: "Chi. Karthik", te: "చి. కార్తీక్" },
    },
    {
      label: { en: "The bride’s family", te: "వధువు కుటుంబం" },
      parents: {
        en: "Sri Mullapudi Srinivas garu and Smt. Annapurna garu",
        te: "శ్రీ ముళ్ళపూడి శ్రీనివాస్ గారు & శ్రీమతి అన్నపూర్ణ గారు దంపతులు",
      },
      child: { en: "Chi. La. Sau. Sravya", te: "చి. ల. సౌ. శ్రావ్య" },
    },
  ],
  hosts: {
    label: { en: "Those who invite you", te: "ఆహ్వానించువారు" },
    names: {
      en: "The Vemuri and Mullapudi families, with relatives and friends",
      te: "వేమూరి, ముళ్ళపూడి కుటుంబ సభ్యులు మరియు బంధుమిత్రులు",
    },
  },

  portraits: [],
  milestones: [
    { year: "2022", text: { en: "Our families met at a cousin’s wedding in Vijayawada.", te: "విజయవాడలో ఒక బంధువుల పెళ్లిలో మా కుటుంబాలు కలిశాయి." } },
    { year: "2024", text: { en: "Two years of long calls between Hyderabad and Bengaluru.", te: "హైదరాబాద్, బెంగళూరు మధ్య రెండేళ్ల సుదీర్ఘ ఫోన్ కాల్స్." } },
    { year: "2026", text: { en: "The Nischitartham, with both families in one hall.", te: "రెండు కుటుంబాల సమక్షంలో నిశ్చితార్థం." } },
    { year: "{wedding}", text: { en: "We get married in Hyderabad, and we want you there.", te: "హైదరాబాద్‌లో మా పెళ్లి. మీరు తప్పక రావాలి." } },
  ],

  events: [
    {
      id: "pellikuthuru",
      name: { en: "Pellikuthuru", te: "పెళ్లికూతురు" },
      dayOffset: -2,
      start: "09:00",
      end: "12:00",
      venue: {
        name: { en: "The Mullapudi home", te: "ముళ్ళపూడి వారి ఇల్లు" },
        address: { en: "Jubilee Hills, Hyderabad", te: "జూబ్లీ హిల్స్, హైదరాబాద్" },
        mapsUrl: MAPS("Jubilee Hills Hyderabad"),
      },
      dressCode: { en: "Turmeric yellow and leaf green", te: "పసుపు, ఆకుపచ్చ రంగులు" },
      swatch: "#E8B634",
      icon: "haldi",
      note: {
        en: "Turmeric and the mangala snanam for the bride. The groom’s Pellikoduku is the same morning at the Vemuri home.",
        te: "పెళ్లికూతురికి పసుపు, మంగళ స్నానం. అదే ఉదయం వేమూరి వారి ఇంట్లో పెళ్లికొడుకు వేడుక.",
      },
    },
    {
      id: "sangeet",
      name: { en: "Sangeet", te: "సంగీత్" },
      dayOffset: -1,
      start: "19:00",
      end: "23:30",
      venue: { name: { en: "The Lawns, Godavari Convention", te: "గోదావరి కన్వెన్షన్ లాన్స్" }, address: CONVENTION, mapsUrl: CONVENTION_MAPS },
      dressCode: { en: "Festive and ready to dance", te: "పండుగ దుస్తులు" },
      icon: "sangeet",
      note: { en: "Music, a dance from each family, and dinner.", te: "రెండు కుటుంబాల ఆటపాటలు, విందు." },
    },
    {
      id: "vivaham",
      name: { en: "Vivaham", te: "వివాహం" },
      dayOffset: 0,
      start: "08:30",
      end: "13:30",
      highlight: { label: { en: "Sumuhurtham", te: "సుముహూర్తం" }, time: "10:42" },
      venue: {
        name: { en: "Kalyana Mandapam, Godavari Convention", te: "గోదావరి కన్వెన్షన్ కల్యాణ మండపం" },
        address: CONVENTION,
        mapsUrl: CONVENTION_MAPS,
      },
      dressCode: { en: "Silks, and jasmine in your hair", te: "పట్టు వస్త్రాలు, తలలో మల్లెపూలు" },
      swatch: "#962B1C",
      icon: "wedding",
      note: {
        en: "Jeelakarra Bellam at the muhurtham, then talambralu, then lunch on banana leaves.",
        te: "ముహూర్తానికి జీలకర్ర బెల్లం, తర్వాత తలంబ్రాలు, అరిటాకులో భోజనం.",
      },
      image: {
        src: "/photos/jasmine.webp",
        alt: { en: "Jasmine buds for the bride’s hair", te: "పెళ్లికూతురి జడకు మల్లె మొగ్గలు" },
        width: 1400,
        height: 934,
        focus: "50% 55%",
      },
    },
    {
      id: "reception",
      name: { en: "Reception", te: "రిసెప్షన్" },
      dayOffset: 0,
      start: "19:30",
      end: "23:00",
      venue: { name: { en: "The Grand Hall, Godavari Convention", te: "గోదావరి కన్వెన్షన్ గ్రాండ్ హాల్" }, address: CONVENTION, mapsUrl: CONVENTION_MAPS },
      dressCode: { en: "Evening formal", te: "సాయంత్రపు వేడుక దుస్తులు" },
      icon: "reception",
    },
  ],

  gallery: [],

  info: [
    {
      icon: "plane",
      title: { en: "Getting there", te: "ఎలా చేరుకోవాలి" },
      body: {
        en: "Rajiv Gandhi International Airport (HYD) is about 45 minutes from Gachibowli. Send us your flight and we will send a car.",
        te: "రాజీవ్ గాంధీ అంతర్జాతీయ విమానాశ్రయం (HYD) నుండి గచ్చిబౌలికి సుమారు 45 నిమిషాలు. మీ ఫ్లైట్ వివరాలు పంపండి, మేము కారు పంపుతాము.",
      },
    },
    {
      icon: "hotel",
      title: { en: "Where to stay", te: "బస ఏర్పాట్లు" },
      body: {
        en: "Rooms are held near the venue for guests coming from out of town, 19 to 22 February. Tell us your dates and we will confirm.",
        te: "ఊరి నుండి వచ్చే అతిథుల కోసం వేదిక దగ్గర ఫిబ్రవరి 19 నుండి 22 వరకు గదులు ఏర్పాటు చేశాము. మీ తేదీలు తెలియజేయండి.",
      },
    },
    {
      icon: "weather",
      title: { en: "Hyderabad in February", te: "ఫిబ్రవరిలో హైదరాబాద్" },
      body: {
        en: "Warm days around 31°C and cool evenings around 18°C. Light silks are perfect.",
        te: "పగలు సుమారు 31°C, సాయంత్రం సుమారు 18°C. తేలికపాటి పట్టు వస్త్రాలు సరిపోతాయి.",
      },
    },
    {
      icon: "gift",
      title: { en: "Gifts", te: "కానుకలు" },
      body: { en: "Your blessings are the only gift we ask for.", te: "మీ ఆశీస్సులే మాకు కానుక." },
    },
  ],

  rsvp: { enabled: true, deadlineDaysBefore: 21, maxGuests: 8 },
  closing: { en: "Come with your family and bless the couple", te: "సకుటుంబంగా విచ్చేసి ఆశీర్వదించండి" },
  signOff: { en: "With love, the Vemuri and Mullapudi families", te: "ప్రేమతో, వేమూరి మరియు ముళ్ళపూడి కుటుంబాలు" },
};

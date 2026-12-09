/**
 * Saath's verified emergency directory.
 *
 * Every entry carries the official page it came from and the date that page was
 * checked. `verification: "official"` means the number was read on a government
 * or public-authority page listed in `source`; `"owner-supplied"` means the
 * owner's registry supplied it and it has not been independently confirmed here.
 * Do not add a hospital, ambulance operator or district number without a source
 * URL that can be checked again — an unverified emergency number can cost a life.
 *
 * `DIRECTORY_VERSION` changes whenever an entry is added, removed or re-checked.
 */
export type DirectoryCategoryId =
  | "medical"
  | "accident"
  | "rescue"
  | "women-child"
  | "mental-health"
  | "disaster"
  | "utility"
  | "cyber";

export interface LocalisedText {
  en: string;
  hi: string;
}

export interface DirectorySource {
  name: string;
  url: string;
}

export interface DirectoryEntry {
  id: string;
  /** Number as published, e.g. "1800-116-117". */
  number: string;
  /** Digits (plus a leading + or 0) used for the `tel:` link. */
  dial: string;
  name: LocalisedText;
  category: DirectoryCategoryId;
  description: LocalisedText;
  coverage: LocalisedText;
  hours: LocalisedText;
  source: DirectorySource;
  /** ISO date the owner last checked the source page, or null. */
  lastVerified: string | null;
  verification: "official" | "owner-supplied";
  emergency: boolean;
  /** Set when the service only covers or is only verified for these states. */
  states?: string[];
  /** English, Hindi and Hinglish words a person might use. */
  searchTerms: string[];
  note?: LocalisedText;
}

export const DIRECTORY_VERSION = "2026.12.1";
export const DIRECTORY_LAST_REVIEWED = "2026-12-06";

export const DIRECTORY_CATEGORIES: { id: DirectoryCategoryId; label: LocalisedText }[] = [
  { id: "medical", label: { en: "Medical", hi: "चिकित्सा" } },
  { id: "accident", label: { en: "Accident & trauma", hi: "दुर्घटना और चोट" } },
  { id: "rescue", label: { en: "Police & fire", hi: "पुलिस और अग्निशमन" } },
  { id: "women-child", label: { en: "Women & children", hi: "महिलाएँ और बच्चे" } },
  { id: "mental-health", label: { en: "Mental health", hi: "मानसिक स्वास्थ्य" } },
  { id: "disaster", label: { en: "Disaster", hi: "आपदा" } },
  { id: "utility", label: { en: "Gas & railway", hi: "गैस और रेल" } },
  { id: "cyber", label: { en: "Cyber fraud", hi: "साइबर धोखाधड़ी" } },
];

const INDIA: LocalisedText = { en: "All India", hi: "पूरा भारत" };
const ROUND_THE_CLOCK: LocalisedText = { en: "24 hours, every day", hi: "24 घंटे, हर दिन" };
const STATE_VARIES: LocalisedText = {
  en: "Availability and call handling vary by state",
  hi: "उपलब्धता और कॉल संभालना राज्य के अनुसार बदलता है",
};

export const EMERGENCY_DIRECTORY: DirectoryEntry[] = [
  {
    id: "erss-112",
    number: "112",
    dial: "112",
    name: { en: "Unified emergency response (ERSS 112)", hi: "एकीकृत आपातकालीन सेवा (ERSS 112)" },
    category: "medical",
    description: {
      en: "India's single emergency number for police, fire, rescue and medical help. Use it first when someone is in immediate danger. It works from mobile phones and can be used where other numbers are not answered.",
      hi: "पुलिस, दमकल, बचाव और चिकित्सा सहायता के लिए भारत का एकल आपातकालीन नंबर। किसी के तुरंत खतरे में होने पर पहले यही नंबर लगाएँ।",
    },
    coverage: INDIA,
    hours: ROUND_THE_CLOCK,
    source: {
      name: "Ministry of Home Affairs — ERSS",
      url: "https://www.mha.gov.in/emergency-response-support-system-erss",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: true,
    searchTerms: [
      "emergency",
      "ambulance",
      "police",
      "fire",
      "rescue",
      "help",
      "sos",
      "accident",
      "urgent",
      "not breathing",
      "breathing",
      "unconscious",
      "severe bleeding",
      "chest pain",
      "madad",
      "aapada",
      "khatra",
      "durghatna",
      "aag",
      "saans",
      "behosh",
      "एम्बुलेंस",
      "पुलिस",
      "आग",
      "मदद",
      "आपातकाल",
      "खतरा",
      "दुर्घटना",
      "सांस",
      "बेहोश",
      "सीने में दर्द",
    ],
    note: {
      en: "Existing 100, 101 and 108 calls are being integrated into 112. If 112 does not connect, try the direct service number below.",
      hi: "मौजूदा 100, 101 और 108 को 112 में जोड़ा जा रहा है। अगर 112 न लगे तो नीचे दिया सीधा नंबर आज़माएँ।",
    },
  },
  {
    id: "ambulance-108",
    number: "108",
    dial: "108",
    name: { en: "Emergency ambulance (108)", hi: "आपातकालीन एम्बुलेंस (108)" },
    category: "medical",
    description: {
      en: "National Ambulance Service emergency response for critical care, trauma and accident victims. The ambulance is dispatched to the scene and can stabilise and transport the person. Free at the point of use where the service is supported under the National Health Mission.",
      hi: "गंभीर हालत, चोट और दुर्घटना के मरीज़ों के लिए राष्ट्रीय एम्बुलेंस सेवा। एम्बुलेंस मौके पर आती है और मरीज़ को अस्पताल ले जाती है। जहाँ यह सेवा उपलब्ध है वहाँ यह मुफ़्त है।",
    },
    coverage: { en: "All India (state-operated)", hi: "पूरा भारत (राज्य द्वारा संचालित)" },
    hours: ROUND_THE_CLOCK,
    source: {
      name: "National Health Mission — ambulance services",
      url: "https://nhm.gov.in/index1.php?lang=1&level=2&lid=189&sublinkid=1217",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: true,
    searchTerms: [
      "ambulance",
      "emergency ambulance",
      "critical care",
      "trauma",
      "accident",
      "bleeding",
      "unconscious",
      "not breathing",
      "saans",
      "behosh",
      "khoon",
      "ambulance chahiye",
      "एम्बुलेंस",
      "गंभीर",
      "बेहोश",
      "सांस",
      "खून",
    ],
    note: {
      en: "108 is the emergency response ambulance. It is not the same service as 102.",
      hi: "108 आपातकालीन एम्बुलेंस है। यह 102 से अलग सेवा है।",
    },
  },
  {
    id: "ambulance-102",
    number: "102",
    dial: "102",
    name: { en: "Patient transport ambulance (102)", hi: "मरीज़ परिवहन एम्बुलेंस (102)" },
    category: "medical",
    description: {
      en: "Basic patient transport under the National Ambulance Service, focused on pregnant women, newborns and children, including transfer between facilities and drop-back after treatment. For a life-threatening emergency, call 112 or 108 instead.",
      hi: "राष्ट्रीय एम्बुलेंस सेवा के तहत बुनियादी मरीज़ परिवहन, मुख्य रूप से गर्भवती महिलाओं, नवजात शिशुओं और बच्चों के लिए। जान का खतरा हो तो 112 या 108 पर कॉल करें।",
    },
    coverage: { en: "All India (state-operated)", hi: "पूरा भारत (राज्य द्वारा संचालित)" },
    hours: ROUND_THE_CLOCK,
    source: {
      name: "National Health Mission — ERS / patient transport",
      url: "https://nhm.gov.in/index1.php?lang=1&level=2&lid=189&sublinkid=1217",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: false,
    searchTerms: [
      "patient transport",
      "pregnant",
      "delivery",
      "newborn",
      "baby",
      "child",
      "hospital transfer",
      "referral",
      "garbhvati",
      "bachcha",
      "मरीज़ परिवहन",
      "गर्भवती",
      "शिशु",
      "बच्चा",
      "अस्पताल",
    ],
    note: {
      en: "102 is patient transport, not the emergency response ambulance. Emergency departments are not listed here because hospital numbers could not be verified for every district.",
      hi: "102 मरीज़ परिवहन है, आपातकालीन एम्बुलेंस नहीं। हर ज़िले के अस्पताल नंबर सत्यापित न होने के कारण यहाँ अस्पताल सूची नहीं है।",
    },
  },
  {
    id: "police-100",
    number: "100",
    dial: "100",
    name: { en: "Police control room (100)", hi: "पुलिस कंट्रोल रूम (100)" },
    category: "rescue",
    description: {
      en: "Direct police helpline. 112 is the unified number and is preferred for an emergency; 100 remains a direct police line in many states.",
      hi: "सीधा पुलिस हेल्पलाइन। आपात स्थिति में 112 पसंदीदा है; कई राज्यों में 100 सीधा पुलिस नंबर है।",
    },
    coverage: { en: "All India (state police)", hi: "पूरा भारत (राज्य पुलिस)" },
    hours: ROUND_THE_CLOCK,
    source: {
      name: "ERSS 112 — frequently asked questions",
      url: "https://www.112.gov.in/faq",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: true,
    searchTerms: [
      "police",
      "theft",
      "crime",
      "unsafe",
      "threat",
      "harassment",
      "police chahiye",
      "chor",
      "पुलिस",
      "चोरी",
      "खतरा",
      "धमकी",
    ],
  },
  {
    id: "fire-101",
    number: "101",
    dial: "101",
    name: { en: "Fire and rescue (101)", hi: "अग्निशमन और बचाव (101)" },
    category: "rescue",
    description: {
      en: "Fire brigade and rescue service for a fire, smoke, a trapped person or a structural collapse. 112 also reaches fire and rescue.",
      hi: "आग, धुएँ, फँसे व्यक्ति या इमारत ढहने पर दमकल और बचाव सेवा। 112 से भी अग्निशमन सहायता मिलती है।",
    },
    coverage: { en: "All India (municipal / state)", hi: "पूरा भारत (नगरपालिका / राज्य)" },
    hours: ROUND_THE_CLOCK,
    source: {
      name: "ERSS 112 — frequently asked questions",
      url: "https://www.112.gov.in/faq",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: true,
    searchTerms: [
      "fire",
      "smoke",
      "burning",
      "trapped",
      "rescue",
      "fire brigade",
      "aag",
      "dhuan",
      "आग",
      "धुआँ",
      "दमकल",
      "बचाव",
    ],
  },
  {
    id: "road-accident-1073",
    number: "1073",
    dial: "1073",
    name: { en: "Road accident emergency service (1073)", hi: "सड़क दुर्घटना आपातकालीन सेवा (1073)" },
    category: "accident",
    description: {
      en: "State road-accident emergency line, listed by the Government of Haryana for road accident assistance. For an accident with injury, call 112 or 108 as well — the ambulance and police response is what starts medical care.",
      hi: "सड़क दुर्घटना सहायता के लिए राज्य आपातकालीन लाइन, हरियाणा सरकार द्वारा सूचीबद्ध। चोट लगने पर 112 या 108 भी कॉल करें — एम्बुलेंस और पुलिस ही इलाज शुरू करते हैं।",
    },
    coverage: { en: "Haryana (state-listed); other states may differ", hi: "हरियाणा (राज्य सूची); अन्य राज्य अलग हो सकते हैं" },
    hours: ROUND_THE_CLOCK,
    source: {
      name: "District Hansi, Government of Haryana — helpline",
      url: "https://hansi.haryana.gov.in/helpline/",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: true,
    states: ["Haryana"],
    searchTerms: [
      "road accident",
      "car crash",
      "bike accident",
      "collision",
      "highway",
      "durghatna",
      "gaadi takkar",
      "सड़क दुर्घटना",
      "गाड़ी",
      "टक्कर",
      "हादसा",
    ],
    note: {
      en: "This is a state line. A serious injury still needs 112 or 108 immediately.",
      hi: "यह राज्य की लाइन है। गंभीर चोट में तुरंत 112 या 108 पर कॉल करें।",
    },
  },
  {
    id: "highway-1033",
    number: "1033",
    dial: "1033",
    name: { en: "National Highway helpline (1033)", hi: "राष्ट्रीय राजमार्ग हेल्पलाइन (1033)" },
    category: "accident",
    description: {
      en: "24×7 NHAI helpline for National Highway users: accidents, breakdowns, ambulances, cranes and highway patrol. It covers NHAI tolled stretches; it is not a replacement for 112 in a medical emergency.",
      hi: "राष्ट्रीय राजमार्ग उपयोगकर्ताओं के लिए 24×7 NHAI हेल्पलाइन: दुर्घटना, गाड़ी खराब, एम्बुलेंस, क्रेन और हाईवे पेट्रोल। यह चिकित्सा आपात स्थिति में 112 का विकल्प नहीं है।",
    },
    coverage: { en: "National Highways managed by NHAI", hi: "NHAI द्वारा प्रबंधित राष्ट्रीय राजमार्ग" },
    hours: ROUND_THE_CLOCK,
    source: {
      name: "IHMCL / NHAI — 24×7 National Highway helpline 1033",
      url: "https://ihmcl.co.in/24x7-national-highways-helpline-1033/",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: false,
    searchTerms: [
      "highway",
      "national highway",
      "breakdown",
      "vehicle stopped",
      "puncture",
      "towing",
      "crane",
      "fuel",
      "petrol",
      "diesel",
      "khatam",
      "gaadi band",
      "राजमार्ग",
      "गाड़ी खराब",
      "पेट्रोल",
      "टोइंग",
    ],
    note: {
      en: "Fuel delivery is not guaranteed. Ask the operator what help is available at your location.",
      hi: "ईंधन पहुँचाना गारंटी नहीं है। ऑपरेटर से पूछें कि आपकी जगह पर क्या सहायता उपलब्ध है।",
    },
  },
  {
    id: "disaster-1070",
    number: "1070",
    dial: "1070",
    name: {
      en: "Relief Commissioner — natural calamities (1070)",
      hi: "राहत आयुक्त — प्राकृतिक आपदा (1070)",
    },
    category: "disaster",
    description: {
      en: "State relief and disaster coordination line listed by the National Portal of India. Use 112 first for immediate danger to life; 1070 is for relief coordination during a declared calamity.",
      hi: "भारत के राष्ट्रीय पोर्टल पर सूचीबद्ध राज्य राहत और आपदा समन्वय लाइन। जान का तुरंत खतरा हो तो पहले 112; 1070 घोषित आपदा में राहत समन्वय के लिए है।",
    },
    coverage: { en: "State relief machinery", hi: "राज्य राहत तंत्र" },
    hours: { en: "Office hours may apply", hi: "कार्यालय समय लागू हो सकता है" },
    source: {
      name: "National Portal of India — helpline directory",
      url: "https://www.india.gov.in/directory/helpline",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: true,
    searchTerms: [
      "disaster",
      "flood",
      "earthquake",
      "cyclone",
      "relief",
      "evacuation",
      "baadh",
      "bhukamp",
      "बाढ़",
      "भूकंप",
      "आपदा",
      "राहत",
    ],
  },
  {
    id: "disaster-1077",
    number: "1077",
    dial: "1077",
    name: { en: "District disaster control room (1077)", hi: "ज़िला आपदा नियंत्रण कक्ष (1077)" },
    category: "disaster",
    description: {
      en: "District-level disaster control room used by several states for local flood, storm and evacuation coordination. The number is often 1077 but the district control room and its availability must be confirmed locally.",
      hi: "कई राज्यों में स्थानीय बाढ़, तूफ़ान और निकासी समन्वय के लिए ज़िला आपदा नियंत्रण कक्ष। नंबर अक्सर 1077 है, लेकिन ज़िला कक्ष और उसकी उपलब्धता स्थानीय रूप से पुष्टि करें।",
    },
    coverage: { en: "District control room (state-dependent)", hi: "ज़िला नियंत्रण कक्ष (राज्य पर निर्भर)" },
    hours: { en: "Varies by district", hi: "ज़िले के अनुसार बदलता है" },
    source: {
      name: "Kamrup District, Government of Assam — helplines",
      url: "https://kamrup.assam.gov.in/all-helplines-numbers",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: true,
    searchTerms: [
      "district disaster",
      "control room",
      "flood",
      "evacuation",
      "shelter",
      "local disaster",
      "baadh",
      "ज़िला",
      "बाढ़",
      "निकासी",
    ],
    note: {
      en: "A district may publish a different control-room number. Confirm it with your district administration before relying on it.",
      hi: "ज़िला अलग नियंत्रण कक्ष नंबर प्रकाशित कर सकता है। भरोसा करने से पहले ज़िला प्रशासन से पुष्टि करें।",
    },
  },
  {
    id: "women-181",
    number: "181",
    dial: "181",
    name: { en: "Women Helpline (181)", hi: "महिला हेल्पलाइन (181)" },
    category: "women-child",
    description: {
      en: "National toll-free helpline for women in distress or facing violence, run by the Ministry of Women and Child Development. It links callers to ERSS 112, One Stop Centres, police and counselling.",
      hi: "महिला एवं बाल विकास मंत्रालय की राष्ट्रीय टोल-फ्री हेल्पलाइन, संकट में या हिंसा का सामना कर रही महिलाओं के लिए। यह ERSS 112, वन स्टॉप सेंटर, पुलिस और परामर्श से जोड़ती है।",
    },
    coverage: { en: "All India except where a state runs its own line", hi: "पूरा भारत, जहाँ राज्य अपनी लाइन चलाता है वहाँ छोड़कर" },
    hours: ROUND_THE_CLOCK,
    source: {
      name: "Ministry of Women and Child Development — Women Helpline 181",
      url: "https://www.wcd.gov.in/women/help",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: true,
    searchTerms: [
      "women",
      "woman",
      "domestic violence",
      "harassment",
      "abuse",
      "unsafe",
      "mahila",
      "ghar mein maar",
      "chedchad",
      "महिला",
      "घरेलू हिंसा",
      "छेड़छाड़",
      "सुरक्षा",
    ],
  },
  {
    id: "women-1091",
    number: "1091",
    dial: "1091",
    name: { en: "Women in distress — Haryana (1091)", hi: "संकट में महिला — हरियाणा (1091)" },
    category: "women-child",
    description: {
      en: "Women's helpline number listed by the Government of Haryana. 1091 is not described the same way by every state: the National Portal lists it as an anti-obscene-calls cell, so treat it as a state line and use 181 for the national women's helpline.",
      hi: "हरियाणा सरकार द्वारा सूचीबद्ध महिला हेल्पलाइन। हर राज्य में 1091 का अर्थ एक जैसा नहीं है; राष्ट्रीय पोर्टल इसे अश्लील कॉल सेल बताता है। इसे राज्य लाइन मानें और राष्ट्रीय महिला हेल्पलाइन के लिए 181 उपयोग करें।",
    },
    coverage: { en: "Haryana", hi: "हरियाणा" },
    hours: {
      en: "State control room; confirm current hours",
      hi: "राज्य नियंत्रण कक्ष; मौजूदा समय की पुष्टि करें",
    },
    source: {
      name: "District Hansi, Government of Haryana — helpline",
      url: "https://hansi.haryana.gov.in/helpline/",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: true,
    states: ["Haryana"],
    searchTerms: [
      "women haryana",
      "1091",
      "mahila haryana",
      "women distress",
      "महिला हरियाणा",
      "संकट",
      "छेड़छाड़",
    ],
    note: {
      en: "State-dependent meaning. For a national women's helpline use 181; for immediate danger use 112.",
      hi: "अर्थ राज्य पर निर्भर है। राष्ट्रीय महिला हेल्पलाइन के लिए 181; तुरंत खतरे में 112।",
    },
  },
  {
    id: "child-1098",
    number: "1098",
    dial: "1098",
    name: { en: "Child Helpline (1098)", hi: "चाइल्ड हेल्पलाइन (1098)" },
    category: "women-child",
    description: {
      en: "24×7 free helpline for children in need of care and protection, run under Mission Vatsalya and integrated with ERSS 112. Use it for a missing child, abuse, child labour or a child in danger.",
      hi: "देखभाल और सुरक्षा की ज़रूरत वाले बच्चों के लिए 24×7 मुफ़्त हेल्पलाइन, मिशन वात्सल्य के तहत ERSS 112 से जुड़ी। खोए बच्चे, दुर्व्यवहार, बाल श्रम या खतरे में बच्चे के लिए।",
    },
    coverage: INDIA,
    hours: ROUND_THE_CLOCK,
    source: {
      name: "Ministry of Women and Child Development — Child Helpline 1098",
      url: "https://www.wcd.gov.in/child/child-helpline",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: true,
    searchTerms: [
      "child",
      "child abuse",
      "missing child",
      "child labour",
      "child in danger",
      "baccha",
      "bachcha kho gaya",
      "बच्चा",
      "बाल शोषण",
      "खोया",
      "खतरा",
    ],
  },
  {
    id: "telemanas-14416",
    number: "14416",
    dial: "14416",
    name: { en: "Tele-MANAS mental health support (14416)", hi: "टेली-मानस मानसिक स्वास्थ्य सहायता (14416)" },
    category: "mental-health",
    description: {
      en: "Free, 24×7 national tele-mental health service of the Ministry of Health and Family Welfare, with counselling in more than 20 languages and referral to in-person care. It is not a replacement for emergency help when someone is in immediate danger.",
      hi: "स्वास्थ्य और परिवार कल्याण मंत्रालय की मुफ़्त, 24×7 राष्ट्रीय टेली-मानसिक स्वास्थ्य सेवा, 20 से अधिक भाषाओं में परामर्श और आगे के इलाज का रेफ़रल। तुरंत खतरे में यह आपातकालीन सहायता का विकल्प नहीं है।",
    },
    coverage: INDIA,
    hours: ROUND_THE_CLOCK,
    source: {
      name: "Tele-MANAS, Ministry of Health and Family Welfare",
      url: "https://telemanas.mohfw.gov.in/",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: false,
    searchTerms: [
      "mental health",
      "counselling",
      "depression",
      "anxiety",
      "panic",
      "suicide",
      "self harm",
      "stress",
      "mann",
      "pareshan",
      "ghabrahat",
      "मानसिक",
      "परामर्श",
      "तनाव",
      "आत्महत्या",
      "घबराहट",
    ],
    note: {
      en: "If someone has already harmed themselves or is in immediate danger, call 112 now.",
      hi: "अगर किसी ने खुद को नुकसान पहुँचाया है या तुरंत खतरे में है, तो अभी 112 पर कॉल करें।",
    },
  },
  {
    id: "telemanas-1800",
    number: "1800-891-4416",
    dial: "18008914416",
    name: { en: "Tele-MANAS alternate number", hi: "टेली-मानस वैकल्पिक नंबर" },
    category: "mental-health",
    description: {
      en: "The toll-free alternate to 14416 for the same national Tele-MANAS mental health service.",
      hi: "उसी राष्ट्रीय टेली-मानस सेवा का 14416 के अलावा टोल-फ्री नंबर।",
    },
    coverage: INDIA,
    hours: ROUND_THE_CLOCK,
    source: {
      name: "Directorate General of Health Services — National Mental Health Programme",
      url: "https://dghs.mohfw.gov.in/national-mental-health-programme.php",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: false,
    searchTerms: [
      "telemanas alternate",
      "mental health toll free",
      "counselling",
      "मानसिक",
      "परामर्श",
      "टोल फ्री",
    ],
  },
  {
    id: "poison-1800",
    number: "1800-116-117",
    dial: "1800116117",
    name: { en: "National Poisons Information Centre, AIIMS (toll-free)", hi: "राष्ट्रीय विष सूचना केंद्र, एम्स (टोल-फ्री)" },
    category: "medical",
    description: {
      en: "Round-the-clock poison information service at AIIMS New Delhi for poisoning by medicines, chemicals, pesticides, household products, snake bite and plant toxins. It gives information to callers and clinicians; it does not send an ambulance.",
      hi: "एम्स नई दिल्ली का चौबीसों घंटे विष सूचना सेवा — दवा, रसायन, कीटनाशक, घरेलू उत्पाद, साँप काटने और पौधों के ज़हर के लिए। यह जानकारी देता है; एम्बुलेंस नहीं भेजता।",
    },
    coverage: INDIA,
    hours: ROUND_THE_CLOCK,
    source: {
      name: "AIIMS — National Poisons Information Centre",
      url: "https://www.aiims.edu/index.php/en/npic_intro",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: true,
    searchTerms: [
      "poison",
      "poisoning",
      "swallowed",
      "overdose",
      "tablets",
      "chemical",
      "pesticide",
      "snake bite",
      "zehar",
      "dawai zyada",
      "जहर",
      "ज़हर",
      "ओवरडोज़",
      "दवा",
      "कीटनाशक",
      "साँप",
    ],
    note: {
      en: "If the person is unconscious, not breathing or fitting, call 112 or 108 first and follow the dispatcher's instructions.",
      hi: "अगर व्यक्ति बेहोश है, सांस नहीं ले रहा या दौरा पड़ रहा है, तो पहले 112 या 108 पर कॉल करें और डिस्पैचर के निर्देश मानें।",
    },
  },
  {
    id: "poison-011",
    number: "011-26589391",
    dial: "01126589391",
    name: { en: "National Poisons Information Centre, AIIMS (landline)", hi: "राष्ट्रीय विष सूचना केंद्र, एम्स (लैंडलाइन)" },
    category: "medical",
    description: {
      en: "Landline for the same AIIMS poison information centre when the toll-free line is busy.",
      hi: "टोल-फ्री लाइन व्यस्त होने पर उसी एम्स विष सूचना केंद्र का लैंडलाइन नंबर।",
    },
    coverage: INDIA,
    hours: ROUND_THE_CLOCK,
    source: {
      name: "AIIMS — National Poisons Information Centre",
      url: "https://www.aiims.edu/index.php/en/npic_intro",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: true,
    searchTerms: ["poison", "aiims", "landline", "zehar", "जहर", "विष"],
  },
  {
    id: "lpg-1906",
    number: "1906",
    dial: "1906",
    name: { en: "LPG emergency / gas leak (1906)", hi: "एलपीजी आपातकाल / गैस रिसाव (1906)" },
    category: "utility",
    description: {
      en: "24×7 multilingual LPG emergency helpline of the Ministry of Petroleum and Natural Gas for a cylinder or regulator leak. If there is a fire, call 101 or 112 as well.",
      hi: "सिलेंडर या रेगुलेटर रिसाव के लिए पेट्रोलियम और प्राकृतिक गैस मंत्रालय की 24×7 बहुभाषी एलपीजी आपातकालीन हेल्पलाइन। आग लगी हो तो 101 या 112 भी कॉल करें।",
    },
    coverage: INDIA,
    hours: ROUND_THE_CLOCK,
    source: {
      name: "Ministry of Petroleum and Natural Gas — emergency helpline",
      url: "https://mopng.gov.in/en/marketing/emergency-helpline",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: true,
    searchTerms: [
      "gas leak",
      "lpg",
      "cylinder",
      "regulator",
      "smell gas",
      "gas ki smell",
      "गैस",
      "रिसाव",
      "सिलेंडर",
    ],
    note: {
      en: "Do not switch on electrical equipment or a lighter near a gas leak. Get everyone out and call from outside.",
      hi: "गैस रिसाव के पास बिजली का सामान या लाइटर न जलाएँ। सबको बाहर निकालें और बाहर से कॉल करें।",
    },
  },
  {
    id: "cyber-1930",
    number: "1930",
    dial: "1930",
    name: { en: "Cybercrime financial fraud (1930)", hi: "साइबर अपराध वित्तीय धोखाधड़ी (1930)" },
    category: "cyber",
    description: {
      en: "Ministry of Home Affairs helpline for immediate reporting of financial cyber fraud, linked to the National Cyber Crime Reporting Portal. Report quickly so a bank transfer can be frozen. It is not an emergency medical line.",
      hi: "वित्तीय साइबर धोखाधड़ी की तुरंत रिपोर्ट के लिए गृह मंत्रालय की हेल्पलाइन, राष्ट्रीय साइबर अपराध पोर्टल से जुड़ी। जल्दी रिपोर्ट करें ताकि बैंक ट्रांसफ़र रोका जा सके। यह चिकित्सा आपातकालीन लाइन नहीं है।",
    },
    coverage: INDIA,
    hours: ROUND_THE_CLOCK,
    source: {
      name: "Press Information Bureau — cyber fraud helpline 1930",
      url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=1814120",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: false,
    searchTerms: [
      "cyber",
      "online fraud",
      "UPI fraud",
      "money stolen",
      "bank fraud",
      "scam",
      "hacked",
      "thagi",
      "paise kat gaye",
      "साइबर",
      "धोखाधड़ी",
      "ठगी",
      "पैसे",
      "बैंक",
    ],
    note: {
      en: "Also report on cybercrime.gov.in and tell your bank immediately. A formal complaint is needed after the call.",
      hi: "cybercrime.gov.in पर भी रिपोर्ट करें और बैंक को तुरंत बताएँ। कॉल के बाद औपचारिक शिकायत ज़रूरी है।",
    },
  },
  {
    id: "health-104",
    number: "104",
    dial: "104",
    name: { en: "State health information helpline (104)", hi: "राज्य स्वास्थ्य सूचना हेल्पलाइन (104)" },
    category: "medical",
    description: {
      en: "State-run health information and advice line under the National Health Mission. In participating states it answers questions about hospitals, blood banks, pharmacies and health schemes. It is not a 24×7 emergency dispatch number and does not replace 112 or 108.",
      hi: "राष्ट्रीय स्वास्थ्य मिशन के तहत राज्य स्वास्थ्य सूचना और सलाह लाइन। जिन राज्यों में उपलब्ध है वहाँ अस्पताल, ब्लड बैंक, दवा की दुकान और योजनाओं की जानकारी देती है। यह 24×7 आपातकालीन डिस्पैच नहीं है और 112 या 108 का विकल्प नहीं है।",
    },
    coverage: { en: "State-dependent (participating states)", hi: "राज्य पर निर्भर (भाग लेने वाले राज्य)" },
    hours: { en: "Varies by state", hi: "राज्य के अनुसार बदलता है" },
    source: {
      name: "National Health Mission, Odisha — 104 services",
      url: "https://nhmodisha.gov.in/104_services/",
    },
    lastVerified: "2026-12-06",
    verification: "official",
    emergency: false,
    searchTerms: [
      "health information",
      "hospital information",
      "blood bank",
      "pharmacy",
      "health scheme",
      "doctor",
      "104",
      "अस्पताल",
      "ब्लड बैंक",
      "जानकारी",
      "डॉक्टर",
    ],
    note: {
      en: "No single national blood-bank or hospital phone number is published here: those numbers must be verified district by district.",
      hi: "यहाँ कोई एक राष्ट्रीय ब्लड बैंक या अस्पताल नंबर नहीं दिया गया: ऐसे नंबर हर ज़िले में अलग से सत्यापित करने होंगे।",
    },
  },
  {
    id: "railway-139",
    number: "139",
    dial: "139",
    name: { en: "Railway helpline (139)", hi: "रेलवे हेल्पलाइन (139)" },
    category: "utility",
    description: {
      en: "Indian Railways enquiry and assistance line, including security and medical help on a train in many zones. The owner's registry supplied this entry; confirm the current menu and zone coverage when you call.",
      hi: "भारतीय रेलवे पूछताछ और सहायता लाइन, कई ज़ोन में ट्रेन में सुरक्षा और चिकित्सा सहायता सहित। यह प्रविष्टि मालिक की सूची से है; कॉल करते समय मौजूदा मेन्यू और ज़ोन कवरेज की पुष्टि करें।",
    },
    coverage: { en: "Indian Railways network", hi: "भारतीय रेलवे नेटवर्क" },
    hours: ROUND_THE_CLOCK,
    source: {
      name: "Indian Railways (owner-supplied entry)",
      url: "https://indianrailways.gov.in/",
    },
    lastVerified: null,
    verification: "owner-supplied",
    emergency: true,
    searchTerms: [
      "railway",
      "train",
      "rail",
      "theft on train",
      "train accident",
      "rail madad",
      "ट्रेन",
      "रेलवे",
      "चोरी",
      "दुर्घटना",
    ],
    note: {
      en: "Unverified here. For a train accident with injuries, call 112.",
      hi: "यहाँ असत्यापित। चोट के साथ ट्रेन दुर्घटना में 112 पर कॉल करें।",
    },
  },
];

/** Entries that need a local check before they can be called verified. */
export const LOCAL_RESOURCE_GAPS: LocalisedText[] = [
  {
    en: "Nearest hospital emergency department: not listed because hospital numbers change and could not be verified for every district. Call 104 (state health information) or your district control room, or ask 112 to send the nearest ambulance.",
    hi: "नज़दीकी अस्पताल का आपातकालीन विभाग: सूचीबद्ध नहीं है क्योंकि अस्पतालों के नंबर बदलते हैं और हर ज़िले के लिए सत्यापित नहीं किए जा सके। 104 (राज्य स्वास्थ्य सूचना), ज़िला नियंत्रण कक्ष या 112 से नज़दीकी एम्बुलेंस माँगें।",
  },
  {
    en: "Blood bank: no single national phone number. Ask 104 in participating states, or the hospital where the patient is being treated.",
    hi: "ब्लड बैंक: कोई एक राष्ट्रीय फ़ोन नंबर नहीं। जिन राज्यों में 104 उपलब्ध है वहाँ पूछें, या जिस अस्पताल में मरीज़ है वहाँ पूछें।",
  },
  {
    en: "Private ambulance operators: not listed. Lifeline cannot verify a company's licence, response time or charges, so it does not publish one.",
    hi: "निजी एम्बुलेंस ऑपरेटर: सूचीबद्ध नहीं। लाइफलाइन किसी कंपनी का लाइसेंस, पहुँचने का समय या शुल्क सत्यापित नहीं कर सकता, इसलिए प्रकाशित नहीं करता।",
  },
];

export const HARYANA_ENTRY_IDS = [
  "erss-112",
  "ambulance-108",
  "ambulance-102",
  "fire-101",
  "women-1091",
  "child-1098",
  "road-accident-1073",
  "highway-1033",
];

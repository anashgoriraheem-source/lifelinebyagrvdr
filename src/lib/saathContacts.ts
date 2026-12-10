/**
 * Saath ⇄ assistant bridge.
 *
 * The directory in `src/data/emergencyDirectory.ts` is the only source of
 * emergency numbers. Nothing in this file contains a phone number: every result
 * is a record read from that directory, so editing the directory changes the
 * assistant immediately. The assistant may explain *which* service it found;
 * it never chooses or invents a contact.
 */
import {
  DIRECTORY_CATEGORIES,
  EMERGENCY_DIRECTORY,
  type DirectoryCategoryId,
  type DirectoryEntry,
  type DirectorySource,
  type LocalisedText,
} from "@/data/emergencyDirectory";
import { dialHref, rankDirectory } from "./emergencyDirectory";

export type SaathScope = "national" | "state";

export interface SaathContact {
  id: string;
  /** Number as published, e.g. "1800-116-117". */
  number: string;
  dial: string;
  /** `tel:` link built from the published digits, never from free text. */
  telHref: string;
  name: LocalisedText;
  category: DirectoryCategoryId;
  categoryLabel: LocalisedText;
  description: LocalisedText;
  coverage: LocalisedText;
  hours: LocalisedText;
  source: DirectorySource;
  lastVerified: string | null;
  verification: DirectoryEntry["verification"];
  /** Official source *and* a check date. An owner-supplied row is not verified. */
  verified: boolean;
  scope: SaathScope;
  emergency: boolean;
  states: string[];
  note?: LocalisedText;
}

export type SaathIntentId =
  | "none"
  | "general"
  | "ambulance"
  | "patient-transport"
  | "police"
  | "fire"
  | "accident"
  | "highway"
  | "poison"
  | "women"
  | "child"
  | "disaster"
  | "mental-crisis"
  | "mental-support"
  | "gas"
  | "cyber"
  | "railway"
  | "health";

export interface SaathIntent {
  id: SaathIntentId;
  /** Human label used in the answer sentence. */
  label: string;
  /** Directory ids in the order they should be offered. */
  serviceIds: string[];
  category?: DirectoryCategoryId;
  /** True when the person asked for "a number" without naming a service. */
  ambiguous: boolean;
  /** The person is asking for a contact rather than describing a symptom. */
  asksForNumber: boolean;
}

export const SAATH_INTENT_LABELS: Record<SaathIntentId, string> = {
  none: "emergency contact",
  general: "emergency contact",
  ambulance: "emergency ambulance",
  "patient-transport": "patient transport ambulance",
  police: "police",
  fire: "fire and rescue",
  accident: "road accident help",
  highway: "highway assistance",
  poison: "poison information",
  women: "women's helpline",
  child: "child helpline",
  disaster: "disaster relief",
  "mental-crisis": "mental health crisis support",
  "mental-support": "mental health support",
  gas: "LPG or gas leak emergency",
  cyber: "cybercrime reporting",
  railway: "railway assistance",
  health: "health information",
};

/* -------------------------------------------------------------------------- */
/* Intent recognition                                                         */
/* -------------------------------------------------------------------------- */

const ASKS_FOR_NUMBER =
  /\b(number|numbers|helpline|helpline??|contact|dial|phone|call karna|kisko call|kahan call|kaunse number|kaunsa number|nomber)\b|नंबर|नम्बर|हेल्पलाइन|फोन|किसको|कहाँ कॉल|कहां कॉल|कौन सा नंबर/;

const GENERAL_EMERGENCY =
  /\b(emergency|urgent|sos|aapada|aapdaa|khatra|turant|madad|help chahiye|fauran)\b|आपातकाल|आपात|तुरंत|मदद|खतरा/;

interface IntentRule {
  id: SaathIntentId;
  test: RegExp;
  serviceIds: string[];
  category?: DirectoryCategoryId;
}

/**
 * Ordered by how time-critical the service is. When several rules match (an
 * accident that needs an ambulance), the union keeps 112 first.
 */
const INTENT_RULES: IntentRule[] = [
  {
    id: "gas",
    test: /\b(gas ?leak|lpg|gas cylinder|cylinder leak|regulator|smell(?:ing)? gas|gas ki smell|gas ka leak|गैस ?रिसाव|गैस चोरी|सिलेंडर|गैस)\b|गैस/,
    serviceIds: ["erss-112", "lpg-1906"],
    category: "utility",
  },
  {
    id: "fire",
    test: /\b(fire|aag|smoke|dhuan|burning|fire brigade|jal raha|jal rahi|जल रहा|जल रही|आग|धुआं|धुआँ|अग्निशमन)\b|आग|धुआं|धुआँ|अग्निशमन/,
    serviceIds: ["erss-112", "fire-101"],
    category: "rescue",
  },
  {
    id: "mental-crisis",
    test: /\b(suicide|suicidal|kill myself|end my life|self ?harm|harm myself|want to die|आत्महत्या|खुद को नुकसान|मरना चाहता|मरना चाहती)\b|आत्महत्या|खुद को नुकसान/,
    serviceIds: ["erss-112", "telemanas-14416", "telemanas-1800"],
    category: "mental-health",
  },
  {
    id: "poison",
    test: /\b(poison|poisoning|poisoned|overdose|swallowed|toxic|pesticide|insecticide|snake ?bite|zehar|zahar|जहर|ज़हर|जहरीला|कीटनाशक|सांप|साँप|ज़हरीला|निगल)\b|जहर|ज़हर|कीटनाशक|सांप|साँप|निगल/,
    serviceIds: ["erss-112", "poison-1800", "poison-011"],
    category: "medical",
  },
  {
    id: "accident",
    test: /\b(accident|crash|collision|road accident|car crash|bike accident|hit by|takkar|durghatna|gaadi takkar|दुर्घटना|हादसा|टक्कर|सड़क दुर्घटना|गाड़ी टकरा)\b|दुर्घटना|हादसा|टक्कर/,
    serviceIds: ["erss-112", "ambulance-108", "road-accident-1073"],
    category: "accident",
  },
  {
    id: "ambulance",
    test: /\b(ambulance|medical help|medical assistance|medical emergency|paramedic|emri|एम्बुलेंस|रोगी वाहन|चिकित्सा सहायता|मेडिकल)\b|एम्बुलेंस|रोगी वाहन/,
    serviceIds: ["erss-112", "ambulance-108"],
    category: "medical",
  },
  {
    id: "patient-transport",
    test: /\b(patient transport|hospital transfer|referral|pregnant|delivery|newborn|baby transport|रोगी परिवहन|गर्भवती|प्रसव|नवजात)\b|रोगी परिवहन|गर्भवती|प्रसव|नवजात/,
    serviceIds: ["ambulance-102", "erss-112"],
    category: "medical",
  },
  {
    id: "railway",
    test: /\b(railway|rail|train|rail madad|theft on train|रेल|ट्रेन|ट्रेन दुर्घटना)\b|रेल|ट्रेन/,
    serviceIds: ["erss-112", "railway-139"],
    category: "utility",
  },
  {
    id: "police",
    test: /\b(police|thana|thane|theft|stolen|robbery|crime|chor|chori|threat|threatening|harassment|assault|murder|kidnap\w*|पुलिस|थाना|चोरी|धमकी|धमकाना|हमला|मारपीट|अपहरण)\b|पुलिस|थाना|चोरी|धमकी|हमला|मारपीट|अपहरण/,
    serviceIds: ["erss-112", "police-100"],
    category: "rescue",
  },
  {
    // A women's helpline is for violence and harassment, not for "a woman is
    // bleeding" — that is an ambulance. Bare "woman"/"women" must not route here.
    id: "women",
    test: /\b(women ?helpline|mahila ?helpline|domestic violence|ghar mein maar|wife abuse|husband abuse|molest\w*|rape|sexual assault|eve ?teasing|gender violence|महिला हेल्पलाइन|घरेलू हिंसा|छेड़छाड़|दुष्कर्म|महिला सुरक्षा)\b|महिला हेल्पलाइन|घरेलू हिंसा|छेड़छाड़|दुष्कर्म/,
    serviceIds: ["erss-112", "women-181", "women-1091"],
    category: "women-child",
  },
  {
    // 1098 protects a child in need of care. "My child has a fever" is a
    // medical question and must not pull up a child-protection line.
    id: "child",
    test: /\b(child (?:helpline|abuse|labour|missing|lost)|child (?:is |went )?missing|missing child|children helpline|bachcha gum|baccha kho gaya|बच्चा गुम|बच्चा खो गया|बाल श्रम|बाल शोषण|बालिका हेल्पलाइन|चाइल्ड हेल्पलाइन)\b|बच्चा गुम|बच्चा खो गया|बाल श्रम|बाल शोषण|चाइल्ड हेल्पलाइन/,
    serviceIds: ["erss-112", "child-1098"],
    category: "women-child",
  },
  {
    id: "disaster",
    test: /\b(disaster|flood|earthquake|cyclone|storm|landslide|evacuation|relief|aapada|baadh|bhukamp|आपदा|बाढ़|भूकंप|तूफान|चक्रवात|भूस्खलन|राहत)\b|आपदा|बाढ़|भूकंप|तूफान|चक्रवात|राहत/,
    serviceIds: ["erss-112", "disaster-1070", "disaster-1077"],
    category: "disaster",
  },
  {
    id: "mental-support",
    test: /\b(mental health|mental|counselling|counseling|depression|anxiety|panic|stress|tension|मानसिक|मानसिक स्वास्थ्य|परामर्श|अवसाद|चिंता|घबराहट|तनाव)\b|मानसिक|परामर्श|अवसाद|चिंता|घबराहट|तनाव/,
    serviceIds: ["telemanas-14416", "telemanas-1800", "erss-112"],
    category: "mental-health",
  },
  {
    id: "cyber",
    test: /\b(cyber|online fraud|fraud|upi|otp|scam|hacked|money stolen|bank fraud|phishing|साइबर|धोखाधड़ी|ठगी|ऑनलाइन ठगी|पैसे कट|हैक)\b|साइबर|धोखाधड़ी|ठगी|हैक/,
    serviceIds: ["cyber-1930"],
    category: "cyber",
  },
  {
    id: "highway",
    test: /\b(highway|national highway|nhai|breakdown|puncture|towing|crane|vehicle stopped|राजमार्ग|हाईवे|पंचर|टोइंग)\b|राजमार्ग|हाईवे|पंचर/,
    serviceIds: ["highway-1033", "erss-112"],
    category: "accident",
  },
  {
    id: "health",
    // 104 is a health *information* line, not a hospital or blood bank. A
    // "hospital near me" question has no verified district record in Saath, so
    // it must not be answered with a number that looks local.
    test: /\b(blood bank|blood donation|blood needed|health ?helpline|health information|104 helpline|pharmacy ?helpline|रक्त|ब्लड|स्वास्थ्य हेल्पलाइन|रक्तदान)\b|रक्त|ब्लड/,
    serviceIds: ["health-104", "erss-112"],
    category: "medical",
  },
];

/** States and union territories, so "in Haryana" can scope a state-level line. */
export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
] as const;

export function normaliseContactText(text: string) {
  return text
    .toLowerCase()
    .normalize("NFC")
    .replace(/[’']/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** The state named in the question, if any (only whole names, never guesses). */
export function detectState(text: string): string | null {
  const value = normaliseContactText(text);
  for (const state of INDIAN_STATES) {
    // Whole words only: "goa" must not match "goalkeeper", "delhi" must not
    // match a surname it happens to appear inside.
    const pattern = new RegExp(`(^|[^a-z])${state.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^a-z])`);
    if (pattern.test(value)) return state;
  }
  if (value.includes("हरियाणा")) return "Haryana";
  if (value.includes("दिल्ली")) return "Delhi";
  return null;
}

export function detectSaathIntent(text: string): SaathIntent {
  const value = normaliseContactText(text);
  const asksForNumber = ASKS_FOR_NUMBER.test(value);
  const matched: IntentRule[] = INTENT_RULES.filter((rule) => rule.test.test(value));

  if (matched.length > 0) {
    const serviceIds: string[] = [];
    for (const rule of matched) {
      for (const id of rule.serviceIds) {
        if (!serviceIds.includes(id)) serviceIds.push(id);
      }
    }
    // 112 leads whenever any matched service can be life-threatening.
    const timeCritical = matched.some((rule) =>
      ["gas", "fire", "poison", "accident", "ambulance", "police", "women", "child", "disaster", "mental-crisis"].includes(
        rule.id,
      ),
    );
    if (timeCritical && serviceIds.includes("erss-112")) {
      serviceIds.splice(serviceIds.indexOf("erss-112"), 1);
      serviceIds.unshift("erss-112");
    }
    return {
      id: matched[0].id,
      // The first matched service names the sentence; the union only decides
      // which records are offered, so "theft on the train" reads as railway
      // assistance rather than "railway assistance and police".
      label: SAATH_INTENT_LABELS[matched[0].id],
      serviceIds,
      category: matched[0].category,
      ambiguous: false,
      asksForNumber,
    };
  }

  if (asksForNumber) {
    if (GENERAL_EMERGENCY.test(value)) {
      return {
        id: "general",
        label: SAATH_INTENT_LABELS.general,
        serviceIds: ["erss-112"],
        ambiguous: false,
        asksForNumber,
      };
    }
    // "Number batao" with no service named: offer the unified number and ask
    // one short question rather than guessing which service they need.
    return {
      id: "general",
      label: SAATH_INTENT_LABELS.general,
      serviceIds: ["erss-112"],
      ambiguous: true,
      asksForNumber,
    };
  }

  if (GENERAL_EMERGENCY.test(value)) {
    return {
      id: "general",
      label: SAATH_INTENT_LABELS.general,
      serviceIds: ["erss-112"],
      ambiguous: false,
      asksForNumber,
    };
  }

  return {
    id: "none",
    label: SAATH_INTENT_LABELS.none,
    serviceIds: [],
    ambiguous: false,
    asksForNumber,
  };
}

/* -------------------------------------------------------------------------- */
/* Retrieval                                                                  */
/* -------------------------------------------------------------------------- */

export interface SaathResolution {
  intent: SaathIntent;
  contacts: SaathContact[];
  /** False when the directory module is empty (a failure, not an empty answer). */
  directoryAvailable: boolean;
  /** The verified number to speak/display first, if any. */
  primary: SaathContact | null;
  /** One short question when the service is genuinely ambiguous. */
  clarification: string | null;
  /** Plain-English statement of what was retrieved, for the answer text. */
  text: string;
}

export interface ResolveSaathOptions {
  text: string;
  /** Deterministic triage level for the turn; >= 2 offers 112 even with no intent. */
  triageLevel?: number;
  /** A state the person asked about or that the app already knows. */
  state?: string | null;
  /** Injectable for tests; production always uses the real directory. */
  entries?: DirectoryEntry[];
  limit?: number;
}

const CATEGORY_LABELS = Object.fromEntries(
  DIRECTORY_CATEGORIES.map((row) => [row.id, row.label]),
) as Record<DirectoryCategoryId, LocalisedText>;

const FALLBACK_CATEGORY: LocalisedText = { en: "Emergency", hi: "आपातकाल" };

export function toSaathContact(entry: DirectoryEntry): SaathContact {
  return {
    id: entry.id,
    number: entry.number,
    dial: entry.dial,
    telHref: dialHref(entry),
    name: entry.name,
    category: entry.category,
    // The same label Saath's own page shows, so the two surfaces cannot drift.
    categoryLabel: CATEGORY_LABELS[entry.category] ?? FALLBACK_CATEGORY,
    description: entry.description,
    coverage: entry.coverage,
    hours: entry.hours,
    source: entry.source,
    lastVerified: entry.lastVerified,
    verification: entry.verification,
    verified: entry.verification === "official" && Boolean(entry.lastVerified),
    scope: entry.states && entry.states.length > 0 ? "state" : "national",
    emergency: entry.emergency,
    states: entry.states ?? [],
    note: entry.note,
  };
}

/** A state-scoped line is offered only when the state is known and matches. */
function usableInState(entry: DirectoryEntry, state?: string | null) {
  if (!entry.states || entry.states.length === 0) return true;
  return Boolean(state && entry.states.includes(state));
}

function dedupe(contacts: SaathContact[]) {
  const seenIds = new Set<string>();
  const seenDials = new Set<string>();
  return contacts.filter((contact) => {
    const dial = contact.dial.replace(/[^\d+]/g, "");
    if (seenIds.has(contact.id) || seenDials.has(dial)) return false;
    seenIds.add(contact.id);
    seenDials.add(dial);
    return true;
  });
}

const CLARIFY_SERVICE =
  "Which service do you need — ambulance, police, fire, or a women/child helpline?";

export function resolveSaathContacts(options: ResolveSaathOptions): SaathResolution {
  const entries = options.entries ?? EMERGENCY_DIRECTORY;
  const limit = Math.max(1, Math.min(options.limit ?? 2, 3));
  const intent = detectSaathIntent(options.text);
  const state = options.state?.trim() || detectState(options.text);
  const triageLevel = options.triageLevel ?? 0;
  const directoryAvailable = entries.length > 0;

  const picked: SaathContact[] = [];
  if (directoryAvailable) {
    const byId = new Map(entries.map((entry) => [entry.id, entry]));
    for (const id of intent.serviceIds) {
      const entry = byId.get(id);
      if (entry && usableInState(entry, state)) picked.push(toSaathContact(entry));
    }

    // No intent, but a possible emergency: offer the unified line and the
    // emergency ambulance, both read from Saath.
    if (picked.length === 0 && triageLevel >= 2) {
      for (const id of ["erss-112", "ambulance-108"]) {
        const entry = byId.get(id);
        if (entry) picked.push(toSaathContact(entry));
      }
    }

    // Last resort for a recognised service whose ids are missing from this
    // deployment of the directory: use its category, never a guessed number.
    if (picked.length === 0 && intent.category) {
      const found = rankDirectory(entries, { query: options.text, category: intent.category }).filter(
        (entry) => usableInState(entry, state),
      );
      for (const entry of found.slice(0, limit)) picked.push(toSaathContact(entry));
    }
  }

  const contacts = dedupe(picked)
    // Within the turn's own order: 112 always leads, then a record that matches
    // the named state, then the national fallback.
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, limit);
  function rank(contact: SaathContact) {
    if (contact.id === "erss-112") return 0;
    if (contact.scope === "state" && state && contact.states.includes(state)) return 1;
    return 2;
  }
  const ordered = [
    ...contacts.filter((contact) => contact.verified),
    ...contacts.filter((contact) => !contact.verified),
  ];
  const primary = ordered[0] ?? null;
  const clarification = intent.ambiguous ? CLARIFY_SERVICE : null;

  return {
    intent,
    contacts: ordered,
    directoryAvailable,
    primary,
    clarification,
    text: saathAnswerText({
      intent,
      contacts: ordered,
      directoryAvailable,
      triageLevel,
      clarification,
    }),
  };
}

const UNREACHABLE =
  "I could not read the Saath contact directory on this device, so I will not guess a number. If anyone is in immediate danger, call 112. The fixed emergency control on this screen still works.";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** "2026-12-06" → "6 Dec 2026", so speech reads a date rather than a code. */
export function formatVerifiedDate(iso: string | null) {
  if (!iso) return null;
  const [year, month, day] = iso.split("-");
  const label = MONTHS[Number(month) - 1];
  if (!year || !label || !day) return iso;
  return `${Number(day)} ${label} ${year}`;
}

function contactLine(contact: SaathContact) {
  const checked = formatVerifiedDate(contact.lastVerified);
  const verified = contact.verified
    ? checked
      ? `verified ${checked}`
      : "verified"
    : "not independently verified by Lifeline";
  return `${contact.name.en} — ${contact.number} (${contact.coverage.en}; ${contact.hours.en}; ${verified})`;
}

export function saathAnswerText(input: {
  intent: SaathIntent;
  contacts: SaathContact[];
  directoryAvailable: boolean;
  triageLevel: number;
  clarification: string | null;
}) {
  const { intent, contacts, directoryAvailable, clarification } = input;
  if (!directoryAvailable) return UNREACHABLE;

  if (contacts.length === 0) {
    if (intent.id === "health") {
      return "Saath does not publish a verified blood-bank or hospital number for every district, so I will not invent one. If someone is in danger, call 112. Saath lists a state health information line only where the state publishes one.";
    }
    if (intent.id === "none") return "";
    return `I could not find a verified Saath number for ${intent.label}. If anyone is in immediate danger, call 112. The fixed emergency control on this screen still works.`;
  }

  const unified = contacts.find((contact) => contact.id === "erss-112");
  const rest = contacts.filter((contact) => contact.id !== "erss-112");
  const [main] = rest;
  const lead =
    unified && intent.id !== "general"
      ? `Call 112 first — India's single number for police, fire, ambulance and rescue, and it works all over the country.`
      : "";
  const mainLine = main
    ? `Saath's verified ${intent.label} line is ${contactLine(main)}.`
    : unified && intent.id !== "general"
      ? "Saath has no separate line for that beyond 112 on this device."
      : `Saath's verified ${intent.ambiguous ? "emergency " : ""}contact is ${contactLine(contacts[0])}.`;
  const note = main?.note?.en ? ` ${main.note.en}` : contacts[0].note?.en ? ` ${contacts[0].note.en}` : "";
  const others = rest
    .filter((contact) => contact.id !== main?.id)
    .map((contact) => `${contact.name.en} — ${contact.number}`)
    .join("; ");
  const also = others ? ` Also listed: ${others}.` : "";
  const action = ` Use Call Now on this screen; Lifeline cannot confirm that a call connected.`;
  return [lead, mainLine, note.trim(), also.trim(), clarification ?? "", action.trim()]
    .filter(Boolean)
    .join(" ");
}

/* -------------------------------------------------------------------------- */
/* Speech                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * A phone number read digit by digit, grouped where the published number groups
 * them: "1800-116-117" → "1 8 0 0, 1 1 6, 1 1 7". Language-neutral, so no voice
 * has to guess how to pronounce a long number.
 */
export function speakableNumber(number: string) {
  return number
    .split(/[-–\s]+/)
    .filter(Boolean)
    .map((group) => group.replace(/[^\d+]/g, "").split("").join(" "))
    .filter(Boolean)
    .join(", ");
}

/**
 * Speech-only transform: published Saath numbers are read digit by digit, and
 * nothing else in the text is altered. The visible text keeps its formatting.
 */
export function numbersForSpeech(text: string, entries: DirectoryEntry[] = EMERGENCY_DIRECTORY) {
  const variants = new Set<string>();
  for (const entry of entries) {
    variants.add(entry.number);
    variants.add(entry.dial);
    variants.add(entry.number.replace(/[-–]/g, " "));
  }
  let out = text;
  const ordered = [...variants]
    .filter((value) => /\d{3}/.test(value))
    .sort((a, b) => b.length - a.length);
  for (const variant of ordered) {
    if (!out.includes(variant)) continue;
    out = out.split(variant).join(speakableNumber(variant));
  }
  return out;
}

/** Digits of every real Saath number, used to police model output. */
export function saathNumberDigits(entries: DirectoryEntry[] = EMERGENCY_DIRECTORY) {
  const digits = new Set<string>();
  for (const entry of entries) {
    digits.add(entry.dial.replace(/[^\d]/g, ""));
    digits.add(entry.number.replace(/[^\d]/g, ""));
  }
  return digits;
}

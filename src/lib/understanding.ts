/**
 * Natural-language understanding for the emergency assistant.
 *
 * This layer sits between raw speech/text and the response. It does not decide
 * what is wrong with a person: it extracts what the person actually said, in
 * their own register, so the conversation can use it. The deterministic triage
 * engine (`triage.ts`) remains the safety floor; this layer can only *raise* the
 * level, never lower it.
 *
 * It is written for how people really speak in an emergency:
 *  - informal Indian English ("feeling very giddy since morning, what to do")
 *  - Hinglish and Devanagari Hindi ("mummy ko chakkar aa rahe hain")
 *  - rushed, hesitant, repeated or incomplete speech ("woh... actually...")
 *  - everyday words instead of medical terms ("haath jal gaya")
 *  - indirect descriptions ("unko kuch serious ho raha hai, theek se baat nahi
 *    kar rahe") that are urgent even though no symptom name is used.
 *
 * Deliberate limits:
 *  - Extraction is phrase-backed and testable, not a medical model. An
 *    unrecognised phrase is left unrecognised rather than guessed.
 *  - A hedged report ("maybe dizzy", "lag raha hai") stays uncertain. It is
 *    never upgraded to a definite symptom.
 *  - `confidence` describes how much of the sentence was understood, never the
 *    clinical likelihood of anything.
 *  - Speech corrections are a small curated table of unambiguous mishearings.
 *    The original words are always preserved for display and editing.
 */
import {
  classifyEmergency,
  combineTriage,
  detectLanguage,
  type TriageCategory,
  type TriageLanguage,
  type TriageLevel,
  type TriageResult,
} from "./triage";

export type PersonId =
  | "self"
  | "father"
  | "mother"
  | "child"
  | "partner"
  | "friend"
  | "other"
  | "unknown";

export interface PersonMention {
  id: PersonId;
  /** "your father", "you", "someone else". English, for the model and UI. */
  label: string;
  pronoun: "he" | "she" | "they" | null;
  /** True when this turn named the person; false when resolved from context. */
  explicit: boolean;
  confidence: number;
}

export type Onset =
  | "sudden"
  | "minutes"
  | "hours"
  | "today"
  | "yesterday"
  | "days"
  | "weeks"
  | "months"
  | "unknown";

export type Severity = "mild" | "moderate" | "severe" | "unknown";

export type Intent =
  | "emergency"
  | "first-aid"
  | "information"
  | "report"
  | "correction"
  | "unclear";

export type NextAction =
  | "call-emergency-now"
  | "contact-emergency-or-clinician"
  | "clinician-if-worse"
  | "information-only";

export type MissingId =
  | "situation"
  | "consciousness"
  | "breathing"
  | "warning-signs"
  | "extent"
  | "person"
  | "onset"
  | "severity";

export interface FollowUp {
  id: MissingId;
  /** One focused question, in the reply language. */
  text: string;
}

export interface SymptomFinding {
  id: string;
  /** Plain-English label, e.g. "chest pressure". */
  label: string;
  category: TriageCategory | null;
  /** The words that matched, from the corrected text. */
  phrase: string;
  certainty: "reported" | "uncertain";
  negated: boolean;
  /** The concept is a warning sign on its own. */
  urgent: boolean;
}

export interface SpeechCorrection {
  from: string;
  to: string;
}

export interface Understanding {
  original: string;
  /** Corrected, whitespace-collapsed text. Never shown as the user's words. */
  normalised: string;
  language: TriageLanguage;
  person: PersonMention | null;
  /** Every person named in this turn, in order. */
  people: PersonMention[];
  pronoun: "he" | "she" | "they" | null;
  symptoms: SymptomFinding[];
  onset: Onset;
  /** The duration words the person used, e.g. "kal se". */
  duration: string | null;
  severity: Severity;
  uncertain: boolean;
  redFlags: string[];
  corrections: SpeechCorrection[];
  intent: Intent;
  missing: MissingId[];
  followUp: FollowUp | null;
  confidence: number;
  nextAction: NextAction;
  triage: TriageResult;
}

/* ------------------------------------------------------------------ */
/* People                                                              */
/* ------------------------------------------------------------------ */

interface PersonRule {
  id: PersonId;
  label: string;
  pronoun: "he" | "she" | "they";
  patterns: RegExp[];
}

/** Third persons first: "meri mummy" also contains "meri", which is a self word. */
const PEOPLE: PersonRule[] = [
  {
    id: "father",
    label: "your father",
    pronoun: "he",
    patterns: [/\b(papa|pappa|father|dad|daddy|pita|pitaji|abba|appa|baba)\b/, /पापा|पिता|पिताजी|अब्बा|अप्पा/],
  },
  {
    id: "mother",
    label: "your mother",
    pronoun: "she",
    patterns: [/\b(mummy|mumma|mother|mom|mommy|maa|mata|ammi|ammi|ma)\b/, /मम्मी|माँ|मां|माता|अम्मी/],
  },
  {
    id: "child",
    label: "a child",
    pronoun: "they",
    patterns: [
      /\b(baby|child|bachcha|bachche|bacche|beta|beti|son|daughter|kid|infant|newborn)\b/,
      /बच्चा|बच्चे|बेटा|बेटी|शिशु/,
    ],
  },
  {
    id: "partner",
    label: "your partner",
    pronoun: "they",
    patterns: [/\b(wife|husband|pati|patni|biwi|spouse|fianc|fiancee)\b/, /पति|पत्नी|बीवी/],
  },
  {
    id: "friend",
    label: "your friend",
    pronoun: "they",
    patterns: [/\b(friend|dost|colleague|roommate|flatmate)\b/, /दोस्त|मित्र|साथी/],
  },
  {
    id: "other",
    label: "someone else",
    pronoun: "they",
    patterns: [
      /\b(uncle|aunty|auntie|aunt|brother|sister|grandfather|grandmother|nana|nani|dada|dadi|neighbour|neighbor|padosi|someone|somebody)\b/,
      /चाचा|मामा|भाई|बहन|दादा|दादी|नाना|नानी|पड़ोसी|कोई/,
    ],
  },
];

const SELF = [/\b(i|me|my|myself|mera|mere|meri|mujhe|main|mai|hum|humko|apna|apni)\b/, /मैं|मुझे|मेरा|मेरे|मेरी|हम/];

const PRONOUN_HE = [/\b(he|him|his)\b/];
const PRONOUN_SHE = [/\b(she|her|hers)\b/];
const PRONOUN_THEY = [
  /\b(they|them|their|themself|themselves)\b/,
  /\b(woh|wo|unko|usko|unka|uska|unki|uski|unhe|unhone|unke|inke)\b/,
  /वे|वह|उनको|उसको|उनका|उसका|उनकी|उसकी|उन्हें/,
];

function matchesAny(text: string, patterns: RegExp[]) {
  return patterns.some((pattern) => pattern.test(text));
}

export function peopleIn(text: string): {
  explicit: PersonMention[];
  pronoun: "he" | "she" | "they" | null;
  selfMentioned: boolean;
} {
  const explicit: PersonMention[] = [];
  for (const rule of PEOPLE) {
    if (!matchesAny(text, rule.patterns)) continue;
    if (explicit.some((person) => person.id === rule.id)) continue;
    explicit.push({
      id: rule.id,
      label: rule.label,
      pronoun: rule.pronoun,
      explicit: true,
      confidence: 0.9,
    });
  }
  const pronoun = matchesAny(text, PRONOUN_HE)
    ? "he"
    : matchesAny(text, PRONOUN_SHE)
      ? "she"
      : matchesAny(text, PRONOUN_THEY)
        ? "they"
        : null;
  return { explicit, pronoun, selfMentioned: matchesAny(text, SELF) };
}

/* ------------------------------------------------------------------ */
/* Speech correction and normalisation                                 */
/* ------------------------------------------------------------------ */

/**
 * Only unambiguous mishearings. Each entry is a whole phrase, so a correction
 * cannot rewrite a clinical detail by accident. "saas" alone is left alone: it
 * also means mother-in-law.
 */
const CORRECTIONS: Array<[RegExp, string]> = [
  [/\bhart attack\b/g, "heart attack"],
  [/\bheard attack\b/g, "heart attack"],
  [/\bhard attack\b/g, "heart attack"],
  [/\bheart attak\b/g, "heart attack"],
  [/\bunconcious\b/g, "unconscious"],
  [/\bun concious\b/g, "unconscious"],
  [/\bunresponsiv\b/g, "unresponsive"],
  [/\bbreathless ness\b/g, "breathlessness"],
  [/\bhi blood pressure\b/g, "high blood pressure"],
  [/\bsaas (lene|lene mein|ki takleef)\b/g, "saans $1"],
  [/\bsans (lene|lene mein|ki takleef)\b/g, "saans $1"],
  [/\bsaansh\b/g, "saans"],
  [/\bshwaas\b/g, "saans"],
  [/\bbukhaar\b/g, "bukhar"],
  [/\bbuhar\b/g, "bukhar"],
  [/\bchakar\b/g, "chakkar"],
  [/\bchakker\b/g, "chakkar"],
  [/\bchakkaar\b/g, "chakkar"],
  [/\bkhun\b/g, "khoon"],
  [/\bbe hosh\b/g, "behosh"],
  [/\bsine mein\b/g, "seene mein"],
  [/\bseena\b/g, "seene"],
  [/\bdrad\b/g, "dard"],
  [/\bkamjori\b/g, "kamzori"],
  [/\bpatha nahi\b/g, "pata nahi"],
  [/\bulti ulti\b/g, "ulti"],
];

function applyCorrections(text: string): { text: string; corrections: SpeechCorrection[] } {
  let value = text;
  const corrections: SpeechCorrection[] = [];
  for (const [pattern, replacement] of CORRECTIONS) {
    const re = new RegExp(pattern.source, "g");
    if (!re.test(value)) continue;
    const before = value;
    value = value.replace(re, replacement);
    if (value !== before) {
      const match = new RegExp(pattern.source, "i").exec(before);
      if (match) {
        const to = match[0].replace(new RegExp(pattern.source, "i"), replacement);
        corrections.push({ from: match[0], to });
      }
    }
  }
  return { text: value, corrections };
}

/** Collapse stutters and repeated words without changing the sentence order. */
function collapseRepeats(text: string) {
  // A whole repeated word only. Without the leading boundary, "has stomach"
  // matched as "s s" and merged into "hastomach", silently corrupting a
  // clinical phrase.
  return text.replace(/(^|\s)(\S+)(\s+\2)+(?=\s|$)/g, "$1$2");
}

/**
 * Fillers removed from the copy used for matching only. Pronouns and person
 * words are kept in the original text, so "woh" can still resolve a person.
 */
function stripFillers(text: string) {
  return text
    .replace(
      /\b(uh|uhh|um|umm|erm|hmm|hm|er|like|you know|i mean|matlab|actually|basically|woh|wo|yaar)\b/g,
      " ",
    )
    .replace(/\s+/g, " ")
    .trim();
}

const ROMAN_HINDI =
  /\b(nahi|nahin|hai|haan|mera|mere|meri|mujhe|usko|unko|unka|uska|unki|uski|koi|kuch|gaya|gayi|raha|rahi|bahut|zyada|thoda|dard|saans|khoon|behosh|chakkar|bukhar|ulti|dast|kamzori|dikkat|takleef|ajeeb|achanak|papa|mummy|bhai|yaar|jaldi|batao|karna|karun|karein|tha|thi|abhi|aaj|kal|subah|raat|pet|sir|haath|pair|seene|chhati|gala|bukhar)\b/;
const DEVANAGARI = /[\u0900-\u097F]/;
const LATIN = /[a-z]{2,}/i;

/**
 * Language of the person's own words. Hindi script, romanised Hindi and a mix
 * of both are reported separately so the reply can follow the person instead
 * of forcing a language choice.
 */
export function detectInputLanguage(text: string): TriageLanguage {
  const devanagari = DEVANAGARI.test(text);
  const romanHindi = ROMAN_HINDI.test(text.toLowerCase());
  const latin = LATIN.test(text);
  if (devanagari && (romanHindi || latin)) return "mixed";
  if (devanagari) return "hi";
  if (romanHindi) return "hinglish";
  return detectLanguage(text);
}

/**
 * Language to reply in. With auto mode the person's own words decide, so a
 * Hinglish question is not answered in formal English; otherwise the explicit
 * choice wins. This only chooses the language of *generated* text — the stored
 * first-aid library is English and says so.
 */
export function replyLanguageFor(input: {
  text: string;
  auto: boolean;
  fallback: "en" | "hi";
}): "en" | "hi" {
  if (!input.auto) return input.fallback;
  return detectInputLanguage(input.text) === "en" ? "en" : "hi";
}

/* ------------------------------------------------------------------ */
/* Symptoms                                                            */
/* ------------------------------------------------------------------ */

interface SymptomRule {
  id: string;
  label: string;
  category: TriageCategory | null;
  urgent: boolean;
  patterns: RegExp[];
}

const SYMPTOMS: SymptomRule[] = [
  {
    id: "not-breathing",
    label: "not breathing normally",
    category: "cpr",
    urgent: true,
    patterns: [
      /\b(not|isn'?t|is not|stopped|no longer) breathing\b/,
      /\bno pulse\b/,
      /\bcardiac arrest\b/,
      /\bheart (has )?stopped\b/,
      /\bsaans (ruk|nahi chal)/,
      /सांस रुक/,
      /साँस रुक/,
      /नाड़ी नहीं/,
    ],
  },
  {
    id: "unresponsive",
    label: "unconscious or unresponsive",
    category: "cpr",
    urgent: true,
    patterns: [
      /\b(unconscious|unresponsive|won'?t wake|does not respond|not responding|passed out|collapsed)\b/,
      /\b(behosh|hosh nahi|uth nahi raha|uth nahi rahi)\b/,
      /बेहोश|बेसुध|होश नहीं/,
    ],
  },
  {
    id: "cannot-breathe",
    label: "cannot breathe",
    category: "breathing",
    urgent: true,
    patterns: [
      /\b(cannot|can'?t|unable to) breathe\b/,
      /\bstruggling to breathe\b/,
      /\bgasping\b/,
      /\bsaans nahi (aa|le|chal)/,
      /सांस नहीं आ/,
      /साँस नहीं आ/,
    ],
  },
  {
    id: "chest-pressure",
    label: "chest pressure",
    category: "chest-pain",
    urgent: true,
    patterns: [
      /\bchest (pressure|tightness|heaviness|tight)\b/,
      /\bpressure (in|on) (the )?chest\b/,
      /\bchest\b.{0,24}\bpressure\b/,
      /\bpressure\b.{0,16}\bchest\b/,
      /\bseene? (mein|me) (bhaaripan|bhaari|bojh|dabav|pressure)\b/,
      /\bchhati (mein|me) (bhaari|bojh|dabav|pressure)\b/,
      /सीने में (दबाव|भारी|बोझ)/,
      /छाती में (दबाव|भारी|बोझ)/,
    ],
  },
  {
    id: "chest-pain",
    label: "chest pain",
    category: "chest-pain",
    urgent: true,
    patterns: [
      /\bchest pain\b/,
      /\bpain (in|on) (the )?chest\b/,
      /\bseene? (mein|me) (dard|takleef)\b/,
      /\bchhati (mein|me) dard\b/,
      /सीने में दर्द/,
      /छाती में दर्द/,
    ],
  },
  {
    id: "breathless",
    label: "breathing difficulty",
    category: "breathing",
    urgent: true,
    patterns: [
      /\b(shortness of breath|short of breath|breathless|difficulty breathing|trouble breathing|hard to breathe)\b/,
      /\bbreathing (problem|difficulty|trouble|issue)\b/,
      /\bsaans (lene|phoolne) (mein|me)\b/,
      /\bsaans (ki )?(takleef|dikkat|problem)\b/,
      /\bsaans\b.{0,24}\bdikkat\b/,
      /\bsaans\b.{0,24}\btakleef\b/,
      /सांस (लेने|फूलने) में/,
      /साँस (लेने|फूलने) में/,
      /सांस (में )?(तकलीफ|दिक्कत)/,
      /सांस फूल/,
    ],
  },
  {
    id: "serious-change",
    label: "a serious change in the person",
    category: null,
    urgent: true,
    patterns: [
      /\b(something serious|kuch serious|kuch gadbad|serious lag raha|serious ho raha)\b/,
      /कुछ गंभीर/,
      /कुछ गड़बड़/,
    ],
  },
  {
    id: "confusion",
    label: "confusion or unusual behaviour",
    category: "stroke",
    urgent: true,
    patterns: [
      /\b(confused|confusion|disoriented|not making sense|talking nonsense|behaving strangely)\b/,
      /\bnot (himself|herself|themselves)\b/,
      /\btheek se baat (bhi )?nahi\b/,
      /होश ठीक नहीं/,
      /ठीक से बात नहीं/,
    ],
  },
  {
    id: "slurred-speech",
    label: "slurred speech",
    category: "stroke",
    urgent: true,
    patterns: [/\bslurred speech\b/, /\bboli (ladkhad|theek nahi)\b/, /बोली लड़खड़ा/],
  },
  {
    id: "one-side-weakness",
    label: "weakness or numbness on one side",
    category: "stroke",
    urgent: true,
    patterns: [
      /\bone side (weak|numb|paralys|droop)/,
      /\bface (is )?droop/,
      /\b(arm|leg) (went |is )?numb\b/,
      /\bsudden weakness\b/,
      /\b(lakwa|chehra tedha)\b/,
      /लकवा|चेहरा टेढ़ा|आधा शरीर/,
    ],
  },
  {
    id: "seizure",
    label: "a seizure",
    category: "seizure",
    urgent: true,
    patterns: [/\b(seizure|convulsion|having a fit|fits)\b/, /\bdaura\b/, /दौरा|मिर्गी/],
  },
  {
    id: "severe-bleeding",
    label: "severe bleeding",
    category: "bleeding",
    urgent: true,
    patterns: [
      /\b(severe|heavy|massive|lots of) bleeding\b/,
      /\bbleeding (heavily|a lot|won'?t stop|will not stop)\b/,
      /\bspurting blood\b/,
      /\bbahut khoon\b/,
      /\bkhoon (ruk|band) nahi\b/,
      /बहुत खून|खून रुक नहीं/,
    ],
  },
  {
    id: "throat-swelling",
    label: "throat or face swelling",
    category: "allergy",
    urgent: true,
    patterns: [
      /\b(throat|tongue|face|lips) (is |are )?(swelling|swollen)\b/,
      /\bswollen (throat|tongue|face|lips)\b/,
      /\banaphyla/,
      /\bgala (sooj|swell)/,
      /\bjeebh sooj/,
      /गला सूज|जीभ सूज/,
    ],
  },
  {
    id: "poisoning",
    label: "poisoning or overdose",
    category: "poisoning",
    urgent: true,
    patterns: [
      /\boverdose\b/,
      /\btook too many (pills|tablets|medicines)\b/,
      /\bpoison(ed|ing)?\b/,
      /\b(zeher|zaher|zahar)\b/,
      /ज़हर|जहर|अधिक दवा/,
    ],
  },
  {
    id: "choking",
    label: "choking",
    category: "choking",
    urgent: true,
    patterns: [
      /\bchoking\b/,
      /\bsomething (is )?stuck in (the|his|her|their) throat\b/,
      /\bdam ghut/,
      /\bgala ghut/,
      /दम घुट|गला घुट/,
    ],
  },
  {
    id: "drowning",
    label: "drowning",
    category: "drowning",
    urgent: true,
    patterns: [/\bdrown(ing|ed)?\b/, /\bpaani mein doob/, /पानी में डूब|डूब रहा/],
  },
  {
    id: "electric-shock",
    label: "an electric shock",
    category: "shock",
    urgent: true,
    patterns: [/\b(electric(al)? shock|electrocut)/, /\bkarant\b/, /करंट|बिजली का झटका/],
  },
  {
    id: "self-harm",
    label: "risk of self-harm",
    category: "mental-health",
    urgent: true,
    patterns: [
      /\b(kill|hurt) (myself|himself|herself|themself)\b/,
      /\bsuicid/,
      /\bend my life\b/,
      /\bwant to die\b/,
      /\bkhudkhushi\b/,
      /आत्महत्या|मरना चाहता|जान दे/,
    ],
  },
  {
    id: "airway-burn",
    label: "a burn on the face or airway",
    category: "burns",
    urgent: true,
    patterns: [
      /\bburn.{0,40}(face|mouth|throat|airway)\b/,
      /\bchemical burn\b/,
      /\belectrical burn\b/,
      /चेहरे पर जल|रसायन.{0,20}जल/,
    ],
  },
  {
    id: "blue-lips",
    label: "blue or grey lips",
    category: "breathing",
    urgent: true,
    patterns: [/\b(blue|grey|gray) (lips|face)\b/, /\bturning blue\b/, /होंठ नीले/],
  },
  {
    id: "vomiting-blood",
    label: "blood in vomit",
    category: "bleeding",
    urgent: true,
    patterns: [
      /\bvomiting blood\b/,
      /\bblood in (the )?vomit\b/,
      /\bkhoon ki ulti\b/,
      /खून की उल्टी/,
    ],
  },
  {
    id: "head-injury",
    label: "a head injury",
    category: "fall",
    urgent: false,
    patterns: [
      /\bhead injury\b/,
      /\bhit (my|his|her|their) head\b/,
      /\bbump on (the |my |his |her )?head\b/,
      /\bconcussion\b/,
      /\bsir (par|mein) chot\b/,
      /सिर की चोट|सिर पर चोट/,
    ],
  },
  {
    id: "burn",
    label: "a burn",
    category: "burns",
    urgent: false,
    patterns: [
      /\b(burn|burned|burnt|scald)\b/,
      /\bjal (gaya|gayi|gaye|raha|rahi|jaye)\b/,
      /जल गया|जल गई|जला/,
    ],
  },
  {
    id: "bleeding",
    label: "bleeding",
    category: "bleeding",
    urgent: false,
    patterns: [/\bbleeding\b/, /\b(khoon|khun)\b/, /खून/, /\bblood\b(?! (pressure|sugar|test|group|type|thinner))/],
  },
  {
    id: "fever",
    label: "fever",
    category: null,
    urgent: false,
    patterns: [/\bfever\b/, /\b(bukhar|bukhaar)\b/, /बुखार/, /\btemperature (is )?(high|badha)\b/],
  },
  {
    id: "dizziness",
    label: "dizziness",
    category: "fainting",
    urgent: false,
    patterns: [
      /\b(dizzy|dizziness|giddy|lightheaded|light-headed|vertigo)\b/,
      /\b(chakkar|chakar|chakker)\b/,
      /चक्कर/,
    ],
  },
  {
    id: "fainting",
    label: "fainting",
    category: "fainting",
    urgent: false,
    patterns: [/\bfaint(ed|ing)?\b/, /\b(blacked out|behoshi)\b/, /बेहोशी/],
  },
  {
    id: "cannot-stand",
    label: "cannot stand or walk",
    category: "fainting",
    urgent: false,
    patterns: [
      /\b(can'?t|cannot|unable to) (stand|walk|get up)\b/,
      /\b(khadi|khada|khade) (bhi )?nahi (ho|hota|hoti|hote|paa)/,
      /खड़ी नहीं हो|खड़ा नहीं हो|खड़े नहीं हो/,
    ],
  },
  {
    id: "vomiting",
    label: "vomiting",
    category: "poisoning",
    urgent: false,
    patterns: [/\bvomit(ing)?\b/, /\bulti\b/, /उल्टी/],
  },
  {
    id: "diarrhoea",
    label: "diarrhoea",
    category: "poisoning",
    urgent: false,
    patterns: [/\bdiarrh/, /\bdast\b/, /दस्त/],
  },
  {
    id: "headache",
    label: "headache",
    category: "stroke",
    urgent: false,
    patterns: [/\bheadache\b/, /\b(sirdard|sar dard)\b/, /सिरदर्द|सिर में दर्द/],
  },
  {
    id: "abdominal-pain",
    label: "stomach pain",
    category: null,
    urgent: false,
    patterns: [
      /\b(stomach|abdominal|tummy|belly) (pain|cramp|ache)\b/,
      /\bpain (in|on) (the )?(stomach|abdomen|tummy|pet)\b/,
      /\bpet (mein|me) dard\b/,
      /\bstomach mein\b.{0,16}\b(pain|dard)\b/,
      /पेट में दर्द/,
    ],
  },
  {
    id: "numbness",
    label: "numbness",
    category: "stroke",
    urgent: false,
    patterns: [/\bnumb(ness)?\b/, /\bsunn\b/, /सुन्न/],
  },
  {
    id: "weakness",
    label: "weakness",
    category: "fainting",
    urgent: false,
    patterns: [/\bweak(ness)?\b/, /\bkamzori\b/, /कमजोरी/],
  },
  {
    id: "palpitations",
    label: "heart racing",
    category: "heart-racing",
    urgent: false,
    patterns: [
      /\b(heart racing|palpitations|fast heartbeat|heart pounding|tachycardia)\b/,
      /\bdhadkan (tez|bahut)\b/,
      /धड़कन/,
    ],
  },
  {
    id: "high-bp",
    label: "very high blood pressure",
    category: "high-bp",
    urgent: false,
    patterns: [
      /\b(high (blood pressure|bp)|bp (is )?(very )?high)\b/,
      /\bbp bahut (zyada|high)\b/,
      /बीपी बहुत|रक्तचाप बहुत/,
    ],
  },
  {
    id: "low-sugar",
    label: "low blood sugar",
    category: "low-sugar",
    urgent: false,
    patterns: [
      /\b(low (blood )?sugar|hypoglyc|sugar (is )?(low|dropped))\b/,
      /\bsugar kam\b/,
      /शुगर कम/,
    ],
  },
  {
    id: "high-sugar",
    label: "high blood sugar",
    category: "high-sugar",
    urgent: false,
    patterns: [
      /\b(high (blood )?sugar|hyperglyc|sugar (is )?(very )?high)\b/,
      /\bsugar (bahut )?(zyada|high)\b/,
      /शुगर (बहुत )?(ज़्यादा|ज्यादा)/,
    ],
  },
  {
    id: "panic",
    label: "panic or severe distress",
    category: "mental-health",
    urgent: false,
    patterns: [
      /\b(panic attack|anxiety attack|can'?t cope|feeling hopeless)\b/,
      /\bghabrahat\b/,
      /घबराहट|पैनिक/,
    ],
  },
  {
    id: "fall",
    label: "a fall",
    category: "fall",
    urgent: false,
    patterns: [
      /\b(fell|fallen|had a fall|tripped)\b/,
      /\bgir (gaya|gayi|gaye)\b/,
      /गिर गया|गिर गई/,
    ],
  },
  {
    id: "broken-bone",
    label: "a possible broken bone",
    category: "fracture",
    urgent: false,
    patterns: [
      /\b(fracture|broken (bone|arm|leg|wrist|ankle|hip|rib))\b/,
      /\bhaddi (toot|tut)/,
      /हड्डी टूट|फ्रैक्चर/,
    ],
  },
  {
    id: "allergic-reaction",
    label: "an allergic reaction",
    category: "allergy",
    urgent: false,
    patterns: [/\ballerg(y|ic)\b/, /\bhives\b/, /\bbee sting\b/, /एलर्जी/],
  },
  {
    id: "swelling",
    label: "swelling",
    category: "allergy",
    urgent: false,
    patterns: [/\bswell(ing|en)\b/, /\bsooj(an|a)?\b/, /सूजन/],
  },
  {
    id: "rash",
    label: "a rash",
    category: "allergy",
    urgent: false,
    patterns: [/\brash\b/, /\bdane\b/, /दाने/],
  },
  {
    id: "sprain",
    label: "a sprain",
    category: "fracture",
    urgent: false,
    patterns: [/\bsprain/, /\bmoch\b/, /मोच/],
  },
  {
    id: "cough",
    label: "a cough",
    category: "breathing",
    urgent: false,
    patterns: [/\bcough\b/, /\bkhansi\b/, /खांसी/],
  },
  {
    id: "cold",
    label: "cold or flu",
    category: "breathing",
    urgent: false,
    patterns: [/\b(common cold|flu|runny nose)\b/, /\bsardi\b/, /\bjukam\b/, /जुकाम/],
  },
  {
    id: "sweating",
    label: "sweating",
    category: null,
    urgent: false,
    patterns: [/\b(sweating|sweaty|perspir)\b/, /\bpaseena\b/, /\bpasina\b/, /पसीना/],
  },
  {
    id: "thirst",
    label: "very thirsty",
    category: "high-sugar",
    urgent: false,
    patterns: [/\bvery thirsty\b/, /\bbahut pyaas\b/, /प्यास/],
  },
  {
    id: "pain",
    label: "pain",
    category: null,
    urgent: false,
    patterns: [/\bpain\b/, /\bdard\b/, /दर्द/],
  },
  {
    id: "injury",
    label: "an injury",
    category: null,
    urgent: false,
    patterns: [/\b(injury|injured)\b/, /\bchot\b/, /चोट/],
  },
];

/**
 * Negation is span-based: from a negation word to the end of that clause. This
 * keeps "no fever, but chest pain" from cancelling the chest pain, while
 * "chest pain nahi hai" still cancels it.
 */
function negatedSpans(text: string): Array<[number, number]> {
  const spans: Array<[number, number]> = [];
  const re = /\b(no|not|without|never|denies|denied|nahi|nahin|bina|mat)\b|नहीं|बिना|मत/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text))) {
    spans.push([match.index, clauseEnd(text, match.index + match[0].length)]);
  }
  return spans;
}

const CLAUSE_BREAK = /[,.;!?]|\b(but|lekin|magar|par|however|instead)\b/;

function clauseEnd(text: string, from: number) {
  const rest = text.slice(from);
  const match = CLAUSE_BREAK.exec(rest);
  return match ? from + match.index : text.length;
}

function isNegated(
  text: string,
  start: number,
  end: number,
  spans: Array<[number, number]>,
) {
  if (spans.some(([from, to]) => start >= from && start < to)) return true;
  // Hindi often puts the negation after the noun: "chest pain nahi hai".
  const after = text.slice(end, clauseEnd(text, end));
  return /\b(nahi|nahin|not|no|never)\b|नहीं/.test(after);
}

/**
 * A symptom phrase can contain the negation itself: "not breathing",
 * "not responding", "cannot breathe", "no pulse". The word "not" there is the
 * finding, not a cancellation of it, so it must not be read as negated.
 */
function phraseCarriesNegation(phrase: string) {
  return /\b(not|no|never|cannot|can'?t|unable|without|nahi|nahin|bina|mat)\b|नहीं|बिना|मत/.test(
    phrase,
  );
}

const HEDGES =
  /\b(maybe|probably|possibly|perhaps|i think|i guess|not sure|don'?t know|do not know|shayad|pata nahi|kya pata|lag raha|lagta hai|ho sakta hai|mujhe samajh nahi)\b|लग रहा|लगता है|शायद|पता नहीं/;

function isHedged(text: string, index: number) {
  const from = Math.max(0, text.lastIndexOf(",", index) + 1, text.lastIndexOf(".", index) + 1);
  return HEDGES.test(text.slice(from, index + 40));
}

function pruneSymptoms(symptoms: SymptomFinding[]): SymptomFinding[] {
  const ids = new Set(symptoms.map((symptom) => symptom.id));
  const drop = new Set<string>();
  const specificPain = ["chest-pain", "chest-pressure", "abdominal-pain", "headache"];
  if (specificPain.some((id) => ids.has(id))) drop.add("pain");
  if (ids.has("severe-bleeding")) drop.add("bleeding");
  if (ids.has("cannot-breathe") || ids.has("not-breathing")) drop.add("breathless");
  if (ids.has("airway-burn")) drop.add("burn");
  if (ids.has("one-side-weakness")) {
    drop.add("numbness");
    drop.add("weakness");
  }
  if (ids.has("vomiting-blood")) {
    drop.add("vomiting");
    drop.add("bleeding");
  }
  if (ids.has("unresponsive")) drop.add("fainting");
  if (ids.has("throat-swelling")) drop.add("swelling");
  return symptoms.filter((symptom) => !drop.has(symptom.id));
}

export function extractSymptoms(text: string): SymptomFinding[] {
  const spans = negatedSpans(text);
  const found: SymptomFinding[] = [];
  for (const rule of SYMPTOMS) {
    let best: { index: number; phrase: string } | null = null;
    for (const pattern of rule.patterns) {
      const re = new RegExp(pattern.source, "g");
      let match: RegExpExecArray | null;
      while ((match = re.exec(text))) {
        if (!best || match.index < best.index) best = { index: match.index, phrase: match[0] };
        if (match.index === re.lastIndex) re.lastIndex += 1;
      }
    }
    if (!best) continue;
    found.push({
      id: rule.id,
      label: rule.label,
      category: rule.category,
      phrase: best.phrase.trim(),
      certainty: isHedged(text, best.index) ? "uncertain" : "reported",
      negated:
        !phraseCarriesNegation(best.phrase) &&
        isNegated(text, best.index, best.index + best.phrase.length, spans),
      urgent: rule.urgent,
    });
  }
  return pruneSymptoms(found);
}

/* ------------------------------------------------------------------ */
/* Timeline and severity                                               */
/* ------------------------------------------------------------------ */

const ONSET_PATTERNS: Array<{ onset: Onset; pattern: RegExp }> = [
  {
    onset: "sudden",
    pattern:
      /\b(sudden|suddenly|all of a sudden|just now|just started|right now|now|achanak|achaank|ek dam|ekdam|turant|abhi)\b|अचानक|अभी/,
  },
  { onset: "minutes", pattern: /\b(\d+|a few|few)\s*(minutes?|mins?)\b|कुछ मिनट/ },
  { onset: "minutes", pattern: /\b(for a while|kuch der|thodi der)\b/ },
  { onset: "hours", pattern: /\b(\d+|a few|few)\s*(hours?|hrs?|ghante|ghanta)\b|कुछ घंटे/ },
  {
    onset: "hours",
    pattern:
      /\b(since (this )?morning|this morning|subah se|aaj subah|last night|raat se|raat bhar)\b/,
  },
  { onset: "today", pattern: /\b(today|aaj|aaj se)\b|आज/ },
  { onset: "yesterday", pattern: /\b(since yesterday|yesterday|kal se|kal raat)\b|कल से/ },
  { onset: "days", pattern: /\b(\d+|a few|few|two|three|four|five|do|teen|char)\s*(days?|din)\b|कुछ दिन/ },
  { onset: "weeks", pattern: /\b(\d+|a few|few|two|three)\s*(weeks?|hafte|hafte se|saptah)\b/ },
  { onset: "months", pattern: /\b(\d+|a few|few|two|three)\s*(months?|mahine|mahina)\b/ },
];

const ONSET_RANK: Record<Onset, number> = {
  sudden: 0,
  minutes: 1,
  hours: 2,
  today: 3,
  yesterday: 4,
  days: 5,
  weeks: 6,
  months: 7,
  unknown: 9,
};

export function extractOnset(text: string): { onset: Onset; duration: string | null } {
  let onset: Onset = "unknown";
  let duration: string | null = null;
  let durationRank = -1;
  let suddenPhrase: string | null = null;
  for (const { onset: candidate, pattern } of ONSET_PATTERNS) {
    const match = pattern.exec(text);
    if (!match) continue;
    if (ONSET_RANK[candidate] < ONSET_RANK[onset]) onset = candidate;
    if (candidate === "sudden") {
      if (!suddenPhrase) suddenPhrase = match[0].trim();
      continue;
    }
    // The duration should be the longest stated period: "kal se" (yesterday)
    // matters more than "abhi" (just now) in the same sentence.
    if (ONSET_RANK[candidate] > durationRank) {
      durationRank = ONSET_RANK[candidate];
      duration = match[0].trim();
    }
  }
  return { onset, duration: duration ?? suddenPhrase };
}

const SEVERITY_PATTERNS: Array<{ severity: Severity; pattern: RegExp }> = [
  {
    severity: "severe",
    pattern:
      /\b(very|severe|severely|badly|unbearable|intense|worst|terrible|bahut|asahniya|tez|hadd se zyada)\b|बहुत|तेज़|असहनीय/,
  },
  { severity: "mild", pattern: /\b(mild|slight|slightly|a little|minor|thoda|halka)\b|थोड़ा|हल्का/ },
  { severity: "moderate", pattern: /\b(moderate|medium|somewhat)\b|मध्यम/ },
];

export function extractSeverity(text: string): Severity {
  for (const { severity, pattern } of SEVERITY_PATTERNS) {
    if (pattern.test(text)) return severity;
  }
  return "unknown";
}

/* ------------------------------------------------------------------ */
/* Risk, intent and next action                                        */
/* ------------------------------------------------------------------ */

const RISK_3 = new Set([
  "not-breathing",
  "unresponsive",
  "cannot-breathe",
  "severe-bleeding",
  "throat-swelling",
  "poisoning",
  "choking",
  "drowning",
  "electric-shock",
  "self-harm",
  "airway-burn",
  "blue-lips",
  "one-side-weakness",
  "slurred-speech",
  "seizure",
  "vomiting-blood",
]);

const RISK_2 = new Set([
  "chest-pain",
  "chest-pressure",
  "breathless",
  "serious-change",
  "confusion",
  "seizure",
  "fainting",
  "cannot-stand",
  "head-injury",
  "broken-bone",
  "vomiting-blood",
]);

/**
 * The level the *words* justify. It is combined with the rule engine with
 * `combineTriage`, so it can only raise the level, never lower it.
 *
 * Chest pain/pressure with breathlessness, sweating or palpitations is treated
 * as a possible heart attack (level 3): that is the combination the rule engine
 * misses when the person says "chest mein pressure" instead of "chest pain".
 */
export function riskLevelOf(symptoms: SymptomFinding[]): TriageLevel {
  const ids = new Set(symptoms.filter((symptom) => !symptom.negated).map((symptom) => symptom.id));
  for (const id of ids) if (RISK_3.has(id)) return 3;
  const chest = ids.has("chest-pain") || ids.has("chest-pressure");
  if (chest) {
    if (
      ids.has("breathless") ||
      ids.has("sweating") ||
      ids.has("palpitations") ||
      ids.has("vomiting") ||
      ids.has("dizziness")
    )
      return 3;
    return 2;
  }
  for (const id of ids) if (RISK_2.has(id)) return 2;
  if (ids.size > 0) return 1;
  return 0;
}

function intentOf(text: string, level: TriageLevel, symptoms: SymptomFinding[]): Intent {
  if (level >= 3) return "emergency";
  if (
    /\b(sorry|correction|i meant|i said|that'?s wrong|galat|galti|bhool|instead|not what i)\b|माफ|गलत/.test(
      text,
    )
  )
    return "correction";
  if (
    /\b(what should i do|what do i do|what to do|what can i do|kya karun|kya karu|kya karna|kya karein|help me|bachao|madad|first aid)\b|क्या करूं|मदद|बचाओ/.test(
      text,
    )
  )
    return "first-aid";
  if (level >= 2) return "emergency";
  if (
    /\?$|\b(what is|what are|why|how does|how do|is it|can it|should i|kya hai|kaise|kyun)\b/.test(text)
  )
    return "information";
  if (symptoms.some((symptom) => !symptom.negated)) return "report";
  return "unclear";
}

function actionFor(level: TriageLevel): NextAction {
  if (level >= 3) return "call-emergency-now";
  if (level === 2) return "contact-emergency-or-clinician";
  if (level === 1) return "clinician-if-worse";
  return "information-only";
}

/* ------------------------------------------------------------------ */
/* Missing information and focused questions                           */
/* ------------------------------------------------------------------ */

const CRITICAL_FOR_QUESTIONS = new Set([
  "breathless",
  "chest-pain",
  "chest-pressure",
  "cannot-breathe",
  "unresponsive",
  "seizure",
  "one-side-weakness",
  "slurred-speech",
  "throat-swelling",
  "bleeding",
  "severe-bleeding",
  "poisoning",
  "fainting",
  "cannot-stand",
  "blue-lips",
  "fall",
  "head-injury",
]);

export function missingInformation(input: {
  level: TriageLevel;
  symptoms: SymptomFinding[];
  person: PersonMention | null;
  onset: Onset;
  severity: Severity;
  text: string;
}): MissingId[] {
  const { level, symptoms, person, onset, severity, text } = input;
  if (level >= 3) return [];
  const missing: MissingId[] = [];
  const reported = symptoms.filter((symptom) => !symptom.negated);
  // With no symptom at all ("jaldi batao, kya karna hai"), the only useful
  // question is what happened. Asking who or when first would waste the turn.
  if (level <= 1 && reported.length === 0) return ["situation"];
  const critical = reported.some((symptom) => CRITICAL_FOR_QUESTIONS.has(symptom.id));
  if (level === 2 && critical) {
    if (!/\b(conscious|awake|responding|response|hosh|behosh|uth|jawab)\b|होश|जवाब/.test(text))
      missing.push("consciousness");
    if (!/\b(breath|breathing|saans|sans)\b|सांस/.test(text)) missing.push("breathing");
    return missing;
  }
  if (symptoms.some((symptom) => symptom.id === "burn" && !symptom.negated)) {
    if (!/\b(small|large|big|palm|hand|face|arm|leg|back|chest|whole|size|percentage)\b/.test(text))
      missing.push("extent");
  }
  if (!person) missing.push("person");
  if (onset === "unknown") missing.push("onset");
  const pain = reported.some((symptom) =>
    /pain|burn|injur|dard|jal|broken/.test(`${symptom.id} ${symptom.label}`),
  );
  if (severity === "unknown" && pain) missing.push("severity");
  // A moderate report can still be a stroke or a heart attack. One focused
  // screening question changes the next step without delaying anything.
  if (level <= 1 && reported.length > 0 && !critical) missing.push("warning-signs");
  return missing;
}

const QUESTION_TEXT: Record<MissingId, { en: string; hi: string }> = {
  situation: {
    en: "What has happened — what is the main problem right now?",
    hi: "क्या हुआ है — अभी मुख्य समस्या क्या है?",
  },
  consciousness: {
    en: "Is the person conscious and responding normally?",
    hi: "क्या व्यक्ति होश में है और सामान्य रूप से जवाब दे रहा है?",
  },
  breathing: {
    en: "Is the person breathing normally?",
    hi: "क्या व्यक्ति की सांस सामान्य चल रही है?",
  },
  "warning-signs": {
    en: "Is there chest pain, trouble breathing, weakness on one side, or trouble speaking?",
    hi: "क्या सीने में दर्द, सांस लेने में तकलीफ़, शरीर के एक तरफ़ कमज़ोरी, या बोलने में दिक्कत है?",
  },
  extent: {
    en: "How big is the burn — smaller than their palm, or larger?",
    hi: "जलन कितनी बड़ी है — हथेली से छोटी, या बड़ी?",
  },
  person: {
    en: "Who is this about — you, or someone else?",
    hi: "यह किसके बारे में है — आप, या कोई और?",
  },
  onset: {
    en: "When did it start — just now, today, or earlier?",
    hi: "यह कब शुरू हुआ — अभी, आज, या पहले से?",
  },
  severity: {
    en: "How bad is it — mild, moderate, or severe?",
    hi: "यह कितना गंभीर है — हल्का, मध्यम, या बहुत तेज़?",
  },
};

/** Questions an assistant turn already asked, so they are never repeated. */
export function askedFromAssistantText(text: string): MissingId[] {
  const lower = text.toLowerCase();
  const asked: MissingId[] = [];
  if (/\bwhat has happened\b|\bmain problem\b|क्या हुआ/.test(lower)) asked.push("situation");
  if (/\b(conscious|responding|awake|hosh)\b|होश/.test(lower)) asked.push("consciousness");
  if (/\b(breathing normally|breath normally|saans)\b|सांस/.test(lower)) asked.push("breathing");
  if (/\bweakness on one side\b|\btrouble speaking\b|एक तरफ़/.test(lower)) asked.push("warning-signs");
  if (/\bhow (big|large) is the burn\b/.test(lower)) asked.push("extent");
  if (/\b(who is this about|who is affected|kis ke baare|kis ke bare)\b/.test(lower)) asked.push("person");
  if (/\bwhen did it start\b|कब शुरू/.test(lower)) asked.push("onset");
  if (/\bhow bad is it\b|कितना गंभीर/.test(lower)) asked.push("severity");
  return asked;
}

export function followUpFor(
  missing: MissingId[],
  asked: string[],
  replyLanguage: "en" | "hi" = "en",
): FollowUp | null {
  const next = missing.find((id) => !asked.includes(id));
  if (!next) return null;
  return { id: next, text: QUESTION_TEXT[next][replyLanguage] };
}

const ONSET_LABEL: Record<Onset, string> = {
  sudden: "started suddenly",
  minutes: "started minutes ago",
  hours: "started within hours",
  today: "started today",
  yesterday: "started yesterday",
  days: "going on for days",
  weeks: "going on for weeks",
  months: "going on for months",
  unknown: "",
};

/** A compact, non-diagnostic summary of what was understood. */
export function summaryOf(input: {
  person: PersonMention | null;
  symptoms: SymptomFinding[];
  onset: Onset;
  severity: Severity;
}): string {
  const parts: string[] = [];
  const labels = [
    ...new Set(
      input.symptoms
        .filter((symptom) => !symptom.negated)
        .map((symptom) => (symptom.certainty === "uncertain" ? `${symptom.label} (uncertain)` : symptom.label)),
    ),
  ].slice(0, 5);
  if (labels.length) parts.push(labels.join(", "));
  const onset = ONSET_LABEL[input.onset];
  if (onset) parts.push(onset);
  if (input.severity !== "unknown") parts.push(`${input.severity} as described`);
  // "So far: you · started suddenly." says nothing useful: onset and severity
  // only mean something next to a named symptom, and a bare person is not a
  // finding. The line is omitted instead of being filled with noise.
  if (labels.length === 0) return "";
  return [input.person?.label, ...parts].filter(Boolean).join(" · ");
}

/* ------------------------------------------------------------------ */
/* Main entry                                                          */
/* ------------------------------------------------------------------ */

export interface UnderstandOptions {
  /** Person established earlier in the conversation, for pronoun resolution. */
  activePerson?: PersonMention | null;
  /** Follow-up ids already asked; they are not offered again. */
  asked?: string[];
  /** Language for the follow-up question text. */
  replyLanguage?: "en" | "hi";
}

export function understand(text: string, options: UnderstandOptions = {}): Understanding {
  const original = (text ?? "").trim();
  const corrected = applyCorrections(original);
  const normalised = collapseRepeats(
    corrected.text.normalize("NFKC").replace(/[’‘`]/g, "'").replace(/\s+/g, " ").trim(),
  );
  const lower = normalised.toLowerCase();
  const matchText = stripFillers(lower);
  const language = detectInputLanguage(original);

  const people = peopleIn(lower);
  let person: PersonMention | null = people.explicit[0] ?? null;
  if (!person && people.pronoun && options.activePerson) {
    person = { ...options.activePerson, explicit: false, confidence: 0.6 };
  }
  if (!person && !people.pronoun && people.selfMentioned) {
    person = { id: "self", label: "you", pronoun: null, explicit: true, confidence: 0.8 };
  }

  const symptoms = extractSymptoms(matchText);
  const timeline = extractOnset(matchText);
  const severity = extractSeverity(matchText);
  const uncertain = HEDGES.test(matchText) || symptoms.some((s) => s.certainty === "uncertain");

  const rules = classifyEmergency(normalised);
  const triage = combineTriage(rules, riskLevelOf(symptoms));
  const level = triage.level;

  const missing = missingInformation({
    level,
    symptoms,
    person,
    onset: timeline.onset,
    severity,
    text: matchText,
  });
  const asked = [...(options.asked ?? []), ...askedFromAssistantText(original)];
  const followUp = followUpFor(missing, asked, options.replyLanguage ?? "en");

  let confidence = 0.2;
  if (symptoms.length) confidence += 0.3;
  if (person?.explicit) confidence += 0.2;
  if (timeline.onset !== "unknown") confidence += 0.15;
  if (lower.split(/\s+/).filter(Boolean).length >= 5) confidence += 0.1;
  if (uncertain) confidence -= 0.15;
  confidence = Math.max(0, Math.min(0.95, Number(confidence.toFixed(2))));

  return {
    original,
    normalised,
    language,
    person,
    people: people.explicit,
    pronoun: people.pronoun,
    symptoms,
    onset: timeline.onset,
    duration: timeline.duration,
    severity,
    uncertain,
    redFlags: triage.redFlags,
    corrections: corrected.corrections,
    intent: intentOf(matchText, level, symptoms),
    missing,
    followUp,
    confidence,
    nextAction: actionFor(level),
    triage,
  };
}

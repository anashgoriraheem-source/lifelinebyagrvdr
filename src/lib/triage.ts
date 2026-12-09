/**
 * Deterministic emergency triage.
 *
 * This is the safety floor, not a diagnosis. A language model may raise a level
 * but never lower it (`combineTriage`). Every rule is phrase-backed and works
 * offline, so SOS and emergency guidance never depend on a network call.
 *
 * Honest limits baked into the result:
 *  - "No warning sign found" is not a statement that the person is safe.
 *  - The score is a rule match count, not a validated clinical risk score.
 *  - Negation handling is pattern-based and deliberately conservative.
 */

export type TriageLevel = 0 | 1 | 2 | 3;

export type TriageCategory =
  | "cpr"
  | "choking"
  | "chest-pain"
  | "stroke"
  | "breathing"
  | "bleeding"
  | "burns"
  | "fracture"
  | "seizure"
  | "allergy"
  | "poisoning"
  | "heat"
  | "shock"
  | "drowning"
  | "fainting"
  | "low-sugar"
  | "high-sugar"
  | "high-bp"
  | "heart-racing"
  | "fall"
  | "mental-health"
  | "fire";

export type TriageLanguage = "en" | "hi" | "hinglish" | "mixed";

export interface TriageResult {
  level: TriageLevel;
  label: string;
  /** English one-liner, deliberately non-diagnostic. */
  summary: string;
  /** Hindi one-liner; safety wording is reviewed English in the UI. */
  summaryHi: string;
  /** Guide ids, strongest match first. */
  categories: TriageCategory[];
  /** Rule ids that matched — no user text, so logs stay low-risk. */
  matched: string[];
  /** Human-readable warning signs for the UI. */
  redFlags: string[];
  language: TriageLanguage;
  source: "rules" | "rules+model";
  /** Rule hits only; never presented as a clinical score. */
  score: number;
  needsClarification: boolean;
}

interface Rule {
  id: string;
  level: 1 | 2 | 3;
  category: TriageCategory;
  label: string;
  patterns: RegExp[];
  /** If this matches, the rule is stale (e.g. "fainted but woke up"). */
  unless?: RegExp;
}

const L3: Rule[] = [
  {
    id: "not-breathing",
    level: 3,
    category: "cpr",
    label: "not breathing normally",
    patterns: [
      /\b(not|isn'?t|is not|stopped|no longer) breathing\b/,
      /\bnot\b[\s.,…-]{1,12}breathing\b/,
      /\bnot breathing normally\b/,
      /\bno pulse\b/,
      /\bcardiac arrest\b/,
      /\bheart (has )?stopped\b/,
      /\bsaans nahi (aa|le|chal)/,
      /\bsaans ruk (gayi|gaya|gai)/,
      /\bnabz nahi\b/,
      /सांस नहीं (ले|चल|आ)/,
      /साँस नहीं (ले|चल|आ)/,
      /सांस रुक/,
      /नाड़ी नहीं/,
    ],
  },
  {
    id: "unresponsive",
    level: 3,
    category: "cpr",
    label: "unconscious or unresponsive",
    patterns: [
      /\bunconscious\b/,
      /\bunresponsive\b/,
      /\bwon'?t wake\b/,
      /\bdoes not respond\b/,
      /\b(isn'?t|is not|not) responding\b/,
      /\bpassed out and\b/,
      /\bcollapsed\b/,
      /\bbehosh\b/,
      /\bhosh nahi\b/,
      /बेहोश/,
      /बेसुध/,
      /होश नहीं/,
    ],
    // "he fainted but is awake now" is urgent, not life-threatening.
    unless: /\b(woke|awake|conscious again|came round|uth gaya|hosh aa)\b|होश आ|उठ गया/,
  },
  {
    id: "cannot-breathe",
    level: 3,
    category: "breathing",
    label: "cannot breathe",
    patterns: [
      /\b(cannot|can'?t|unable to) breathe\b/,
      /\bstruggling to breathe\b/,
      /\bgasping\b/,
      /\b(blue|grey) (lips|face)\b/,
      /\bturning blue\b/,
      /\bsaans nahi aa rahi\b/,
      /\bsaans lene mein bahut dikkat\b/,
      /सांस नहीं आ/,
      /साँस नहीं आ/,
      /होंठ नीले/,
    ],
  },
  {
    id: "severe-bleeding",
    level: 3,
    category: "bleeding",
    label: "severe bleeding",
    patterns: [
      /\b(severe|heavy|massive|lots of) bleeding\b/,
      /\bbleeding (heavily|a lot|won'?t stop|will not stop)\b/,
      /\bspurting blood\b/,
      /\bblood loss\b/,
      /\bbahut khoon\b/,
      /\bkhoon (ruk|band) nahi\b/,
      /\bkhoon bah raha\b/,
      /बहुत खून/,
      /खून रुक नहीं/,
      /खून बह/,
    ],
  },
  {
    id: "choking",
    level: 3,
    category: "choking",
    label: "choking",
    patterns: [
      /\bchoking\b/,
      /\bsomething (is )?stuck in (the|his|her|their) throat\b/,
      /\bcannot (speak|cough|breathe)\b/,
      /\bdam ghut/,
      /\bgala ghut/,
      /दम घुट/,
      /गला घुट/,
    ],
  },
  {
    id: "stroke-signs",
    level: 3,
    category: "stroke",
    label: "possible stroke signs",
    patterns: [
      /(?<!heat )(?<!sun)stroke\b/,
      /\bface (is )?droop/,
      /\bslurred speech\b/,
      /\bone side (weak|numb|paralys|droop)/,
      /\bsudden weakness\b/,
      /\b(arm|leg) (went |is )?numb\b/,
      /\bsaath (chehra|haath)/,
      /\bchehra tedha\b/,
      /\bboli ladd?khad/,
      /\blakwa\b/,
      /स्ट्रोक/,
      /चेहरा टेढ़ा/,
      /बोली लड़खड़ा/,
      /आधा शरीर/,
      /लकवा/,
    ],
  },
  {
    id: "heart-attack",
    level: 3,
    category: "chest-pain",
    label: "possible heart attack",
    patterns: [
      /\bheart attack\b/,
      /\bcrushing chest\b/,
      /\bchest (pain|pressure|tightness).{0,40}(arm|jaw|sweat|breath|nausea|vomit)\b/,
      /\bchest pain\b.{0,20}\b(left arm|jaw)\b/,
      /\bdil ka daura\b/,
      /दिल का दौरा/,
      /सीने में दर्द.{0,40}(बाएं हाथ|जबड़ा|पसीना|सांस)/,
    ],
  },
  {
    id: "anaphylaxis",
    level: 3,
    category: "allergy",
    label: "possible severe allergic reaction",
    patterns: [
      /\banaphyla/,
      /\bthroat (is )?(swelling|closing|closing up)\b/,
      /\btongue (is )?swelling\b/,
      /\bswollen throat\b/,
      /\bsevere allergic reaction\b/,
      /\bgala sooj/,
      /\bjeebh sooj/,
      /गला सूज/,
      /जीभ सूज/,
      /गंभीर एलर्जी/,
    ],
  },
  {
    id: "overdose-poisoning",
    level: 3,
    category: "poisoning",
    label: "poisoning or overdose",
    patterns: [
      /\boverdose\b/,
      /\btook too many (pills|tablets|medicines)\b/,
      /\bpoison(ed|ing)?\b/,
      /\bswallowed (a )?(chemical|acid|bleach|pesticide)\b/,
      /\bzeher\b/,
      /\bzaher\b/,
      /ज़हर/,
      /जहर/,
      /अधिक दवा/,
      /बहुत सी दवा/,
    ],
  },
  {
    id: "prolonged-seizure",
    level: 3,
    category: "seizure",
    label: "seizure that is not stopping",
    patterns: [
      /\bseizure.{0,40}(more than|over) (5|five) minutes\b/,
      /\bseizure.{0,20}(not stopping|won'?t stop)\b/,
      /\bfitting.{0,40}(5|five) minutes\b/,
      /दौरा.{0,30}(5 मिनट|रुक नहीं)/,
    ],
  },
  {
    id: "drowning",
    level: 3,
    category: "drowning",
    label: "drowning",
    patterns: [
      /\bdrown(ing|ed)?\b/,
      /\bunderwater\b/,
      /\bpaani mein doob/,
      /पानी में डूब/,
      /डूब रहा/,
    ],
  },
  {
    id: "electric-shock",
    level: 3,
    category: "shock",
    label: "electric shock",
    patterns: [
      /\belectric(al)? shock\b/,
      /\belectrocut/,
      /\bhigh voltage\b/,
      /\bkarant\b/,
      /बिजली का झटका/,
      /करंट/,
    ],
  },
  {
    id: "self-harm",
    level: 3,
    category: "mental-health",
    label: "immediate risk of self-harm",
    patterns: [
      /\b(kill|hurt) (myself|himself|herself|themself)\b/,
      /\bsuicid/,
      /\bend my life\b/,
      /\bwant to die\b/,
      /\bkhudkhushi\b/,
      /\bmarna chaht/,
      /आत्महत्या/,
      /मरना चाहता/,
      /जान दे/,
    ],
  },
  {
    id: "fire-gas",
    level: 3,
    category: "fire",
    label: "fire or gas emergency",
    patterns: [
      /\b(house|building|room|kitchen) (is )?on fire\b/,
      /\bsmoke (is )?filling\b/,
      /\bgas leak\b/,
      /\baag lag/,
      /आग लग/,
      /धुआं भर/,
      /गैस लीक/,
    ],
  },
  {
    id: "airway-burn",
    level: 3,
    category: "burns",
    label: "burn near the face or airway",
    patterns: [
      /\bburn.{0,40}(face|mouth|throat|airway)\b/,
      /\bchemical burn\b/,
      /\belectrical burn\b/,
      /चेहरे पर जल/,
      /रसायन.{0,20}जल/,
    ],
  },
  {
    id: "severe-heat-stroke",
    level: 3,
    category: "heat",
    label: "heat stroke with confusion or collapse",
    patterns: [
      /heat ?stroke.{0,60}(confus|unconscious|seizure|not sweating|collapse|fitting)/,
      /(confus|unconscious|seizure|collapse).{0,60}heat ?stroke/,
      /लू.{0,30}(बेहोश|भ्रम|दौरा)/,
    ],
  },
];

const L2: Rule[] = [
  {
    id: "breathing-difficulty",
    level: 2,
    category: "breathing",
    label: "difficulty breathing",
    patterns: [
      /\b(difficulty|trouble|problems?) breathing\b/,
      /\bshort(ness)? of breath\b/,
      /\bbreathless\b/,
      /\bwheez/,
      /\basthma attack\b/,
      /\bcannot catch (my|his|her|their) breath\b/,
      /\bsaans (lene|phoolne) (mein|me)/,
      /\bsaans ki takleef\b/,
      /सांस लेने में/,
      /साँस लेने में/,
      /सांस फूल/,
      /साँस फूल/,
    ],
  },
  {
    id: "chest-pain",
    level: 2,
    category: "chest-pain",
    label: "chest pain",
    patterns: [
      /\bchest (pain|tightness|pressure|heaviness)\b/,
      /\bangina\b/,
      /\bseene mein dard\b/,
      /\bchhati mein dard\b/,
      /सीने में दर्द/,
      /छाती में दर्द/,
    ],
  },
  {
    id: "bleeding",
    level: 2,
    category: "bleeding",
    label: "bleeding or a deep wound",
    patterns: [/\bbleeding\b/, /\bdeep (cut|wound)\b/, /\bwound\b/, /\bkhoon\b/, /खून/],
  },
  {
    id: "burn",
    level: 2,
    category: "burns",
    label: "burn",
    patterns: [
      /\bburn(s|ed|t)?\b/,
      /\bscald/,
      /\bjal gaya\b/,
      /\bjal gayi\b/,
      /जल गया/,
      /जल गई/,
      /जला/,
    ],
  },
  {
    id: "fracture",
    level: 2,
    category: "fracture",
    label: "possible broken bone",
    patterns: [
      /\bfracture\b/,
      /\bbroken (bone|arm|leg|wrist|ankle|hip|rib)\b/,
      /\b(arm|leg|wrist|ankle|hip|rib|bone)\s+(is\s+|are\s+)?broken\b/,
      /\bbone (is )?sticking out\b/,
      /\bdeformed (arm|leg|wrist|ankle)\b/,
      /\bhaddi toot/,
      /हड्डी टूट/,
      /फ्रैक्चर/,
    ],
  },
  {
    id: "head-injury",
    level: 2,
    category: "fall",
    label: "head injury",
    patterns: [
      /\bhead injury\b/,
      /\bhit (my|his|her|their) head\b/,
      /\bbump on (the |my |his |her )?head\b/,
      /\bconcussion\b/,
      /\bsir (par|mein) chot\b/,
      /सिर की चोट/,
      /सिर पर चोट/,
    ],
  },
  {
    id: "seizure",
    level: 2,
    category: "seizure",
    label: "seizure",
    patterns: [/\bseizure\b/, /\bconvulsion/, /\bhaving a fit\b/, /\bदौरा\b/, /\bमिर्गी\b/],
  },
  {
    id: "fainting",
    level: 2,
    category: "fainting",
    label: "fainting or severe dizziness",
    patterns: [
      /\bfaint(ed|ing)?\b/,
      /\bpassed out\b/,
      /\bblacked out\b/,
      /\bsevere dizziness\b/,
      /\bchakkar\b/,
      /\bbehoshi\b/,
      /बेहोशी/,
      /चक्कर/,
    ],
  },
  {
    id: "allergy",
    level: 2,
    category: "allergy",
    label: "allergic reaction",
    patterns: [
      /\ballerg(y|ic)\b/,
      /\bhives\b/,
      /\bbee sting\b/,
      /\bswelling (of|in) (the )?(face|lips|eyes)\b/,
      /\bएलर्जी\b/,
      /\bसूजन\b/,
    ],
  },
  {
    id: "heat",
    level: 2,
    category: "heat",
    label: "heat illness",
    patterns: [
      /\bheat (stroke|exhaustion)\b/,
      /\bheatstroke\b/,
      /\bsunstroke\b/,
      /\bloo lag/,
      /लू लग/,
      /गर्मी लग/,
    ],
  },
  {
    id: "low-sugar",
    level: 2,
    category: "low-sugar",
    label: "low blood sugar",
    patterns: [
      /\blow (blood )?sugar\b/,
      /\bhypoglyc/,
      /\bsugar (is )?(low|dropped)\b/,
      /\bsugar kam\b/,
      /शुगर कम/,
      /शर्करा कम/,
    ],
  },
  {
    id: "high-bp",
    level: 2,
    category: "high-bp",
    label: "very high blood pressure",
    patterns: [
      /\b(very )?high (blood pressure|bp)\b/,
      /\bbp (is )?(very )?high\b/,
      /\bbp bahut (zyada|high)\b/,
      /बीपी बहुत/,
      /रक्तचाप बहुत/,
    ],
  },
  {
    id: "panic",
    level: 2,
    category: "mental-health",
    label: "panic or severe distress",
    patterns: [
      /\bpanic attack\b/,
      /\banxiety attack\b/,
      /\bcan'?t cope\b/,
      /\bfeeling hopeless\b/,
      /\bghabrahat\b/,
      /घबराहट/,
      /पैनिक/,
    ],
  },
  {
    id: "fall",
    level: 2,
    category: "fall",
    label: "a fall",
    patterns: [
      /\b(had a|has had|i had|he had|she had|they had) (a )?fall\b/,
      /\bfell (down|from|off)\b/,
      /\btripped and fell\b/,
      /\bgir (gaya|gayi|gaye)\b/,
      /गिर गया/,
      /गिर गई/,
    ],
  },
  {
    id: "vomiting-blood",
    level: 2,
    category: "bleeding",
    label: "blood in vomit",
    patterns: [
      /\bvomiting blood\b/,
      /\bblood in (the )?vomit\b/,
      /\bkhoon ki ulti\b/,
      /खून की उल्टी/,
    ],
  },
];

const L1: Rule[] = [
  {
    id: "fever",
    level: 1,
    category: "high-sugar",
    label: "fever",
    patterns: [/\bfever\b/, /\bbukhar\b/, /बुखार/],
  },
  {
    id: "cough",
    level: 1,
    category: "breathing",
    label: "cough",
    patterns: [/\bcough\b/, /\bkhansi\b/, /खांसी/],
  },
  {
    id: "cold",
    level: 1,
    category: "breathing",
    label: "cold or flu",
    patterns: [/\bcommon cold\b/, /\bflu\b/, /\bsardi\b/, /\bjukam\b/, /जुकाम/],
  },
  {
    id: "pain",
    level: 1,
    category: "fall",
    label: "pain",
    patterns: [/\bpain\b/, /\bdard\b/, /दर्द/],
  },
  {
    id: "weakness",
    level: 1,
    category: "fainting",
    label: "weakness",
    patterns: [/\bweak(ness)?\b/, /\bkamzori\b/, /कमजोरी/],
  },
  {
    id: "vomiting",
    level: 1,
    category: "poisoning",
    label: "vomiting",
    patterns: [/\bvomit(ing)?\b/, /\bulti\b/, /उल्टी/],
  },
  {
    id: "diarrhoea",
    level: 1,
    category: "poisoning",
    label: "diarrhoea",
    patterns: [/\bdiarrh/, /\bdast\b/, /दस्त/],
  },
  {
    id: "rash",
    level: 1,
    category: "allergy",
    label: "rash",
    patterns: [/\brash\b/, /\bdane\b/, /दाने/],
  },
  {
    id: "sprain",
    level: 1,
    category: "fracture",
    label: "sprain",
    patterns: [/\bsprain/, /\bmoch\b/, /मोच/],
  },
  {
    id: "headache",
    level: 1,
    category: "stroke",
    label: "headache",
    patterns: [/\bheadache\b/, /\bsirdard\b/, /सिरदर्द/],
  },
];

const RULES = [...L3, ...L2, ...L1];

/** Phrases that cancel a nearby symptom. Removed before matching. */
const NEGATED: RegExp[] = [
  /\b(no|not|without|never|denies|denied)\s+(any\s+)?(chest pain|pain|bleeding|blood|trouble breathing|difficulty breathing|shortness of breath|fever|vomiting|swelling|injury|burn|seizure|dizziness|numbness|weakness)\b/g,
  /\b(chest pain|bleeding|pain|fever|swelling|injury|burn)\s*(is\s*)?(gone|stopped|better|okay|fine)\b/g,
  /(dard|khoon|bukhar|sujan|chot|daura)\s+(nahi|nahin)\b/g,
  // Hindi/Hinglish puts the negation after the noun. "chest pain nahi hai"
  // must not be read as a reported chest pain.
  /\b(chest pain|chest pressure|pain|bleeding|blood|fever|vomiting|swelling|injury|burn|seizure|dizziness|numbness|weakness|breathlessness)\s+(nahi|nahin|nah)\b/g,
  /\bsaans\s+(theek|normal|ok)\b/g,
  /दर्द\s+नहीं|खून\s+नहीं|बुखार\s+नहीं|सूजन\s+नहीं|सांस\s+ठीक|साँस\s+ठीक/g,
];

const HINGLISH_TOKENS =
  /\b(nahi|nahin|hai|haan|mera|mere|meri|mujhe|usko|unko|koi|kuch|gaya|gayi|raha|rahi|bahut|zyada|dard|saans|khoon|behosh|chakkar|bukhar|ulti|dast|kamzori)\b/;
const DEVANAGARI = /[\u0900-\u097F]/;

const LABELS: Record<TriageLevel, string> = {
  0: "General information",
  1: "Non-urgent concern",
  2: "Urgent concern",
  3: "Possible life-threatening emergency",
};

const SUMMARY: Record<TriageLevel, string> = {
  0: "No emergency warning sign was recognised in this text. That is not proof the person is safe.",
  1: "This does not sound like an immediate emergency from the words alone. It deserves a clinician's advice if it continues or gets worse.",
  2: "This may need urgent medical attention. Contact emergency services or a clinician now rather than waiting to see if it passes.",
  3: "This description contains warning signs that can be life-threatening. Call your local emergency number now and follow the operator's instructions.",
};

const SUMMARY_HI: Record<TriageLevel, string> = {
  0: "इस पाठ में आपातकाल का कोई चेतावनी संकेत नहीं मिला। इसका अर्थ यह नहीं कि व्यक्ति सुरक्षित है।",
  1: "केवल इन शब्दों से यह तत्काल आपातकाल नहीं लगता। लक्षण बने रहें या बढ़ें तो चिकित्सक से सलाह लें।",
  2: "इसके लिए तत्काल चिकित्सा ध्यान की आवश्यकता हो सकती है। इंतज़ार न करें — अभी आपातकालीन सेवा या चिकित्सक से संपर्क करें।",
  3: "इस विवरण में जानलेवा हो सकने वाले चेतावनी संकेत हैं। अभी अपने स्थानीय आपातकालीन नंबर पर कॉल करें और ऑपरेटर के निर्देशों का पालन करें।",
};

export function detectLanguage(text: string): TriageLanguage {
  const hasDev = DEVANAGARI.test(text);
  const hasHinglish = HINGLISH_TOKENS.test(text.toLowerCase());
  if (hasDev && hasHinglish) return "mixed";
  if (hasDev) return "hi";
  if (hasHinglish) return "hinglish";
  return "en";
}

export function normaliseTriageText(text: string) {
  let value = text
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
  for (const pattern of NEGATED) value = value.replace(pattern, " ");
  return value.replace(/\s+/g, " ").trim();
}

/**
 * Classify free text. Deterministic, offline and cheap; safe to run on every
 * keystroke if a caller wants to. Never returns a diagnosis.
 */
export function classifyEmergency(text: string): TriageResult {
  const value = normaliseTriageText(text ?? "");
  const language = detectLanguage(text ?? "");
  const matched: Rule[] = [];

  for (const rule of RULES) {
    if (rule.unless && rule.unless.test(value)) continue;
    if (rule.patterns.some((pattern) => pattern.test(value))) matched.push(rule);
  }

  const highest = matched.reduce<TriageLevel>(
    (max, rule) => (rule.level > max ? rule.level : max),
    0,
  );
  // Two or more independent level-1 concerns are treated as urgent, not normal.
  const level: TriageLevel =
    highest === 1 && new Set(matched.map((r) => r.category)).size >= 3 ? 2 : highest;

  const byLevel = matched.filter((rule) => rule.level >= Math.min(level, 2));
  const categories = [...new Set(byLevel.map((rule) => rule.category))];
  const redFlags = [
    ...new Set(matched.filter((rule) => rule.level >= 2).map((rule) => rule.label)),
  ];

  const words = value.split(/\s+/).filter(Boolean);
  const needsClarification =
    level === 0 &&
    words.length < 8 &&
    /\b(help|problem|sick|unwell|pain|what should i do|emergency|bachao|madad)\b|मदद|क्या करूं|तबीयत/.test(
      value,
    );

  return {
    level,
    label: LABELS[level],
    summary: needsClarification
      ? "There is not enough detail to judge. Describe what is happening and who is affected."
      : SUMMARY[level],
    summaryHi: SUMMARY_HI[level],
    categories,
    matched: matched.map((rule) => rule.id),
    redFlags,
    language,
    source: "rules",
    score: matched.length,
    needsClarification,
  };
}

/**
 * Combine the deterministic result with an optional model classification. The
 * model may raise urgency; it may never lower it. A missing/invalid model
 * level leaves the rules result untouched.
 */
export function combineTriage(rules: TriageResult, modelLevel: TriageLevel | null): TriageResult {
  if (modelLevel === null || modelLevel <= rules.level) return rules;
  return {
    ...rules,
    level: modelLevel,
    label: LABELS[modelLevel],
    summary: SUMMARY[modelLevel],
    summaryHi: SUMMARY_HI[modelLevel],
    source: "rules+model",
  };
}

/** Parse a `TRIAGE: 0..3` first line, returning the remaining answer text. */
export function splitModelTriage(text: string): { level: TriageLevel | null; text: string } {
  const match = /^\s*(?:triage|urgency)\s*[:=]\s*([0-3])\b[^\n]*\n?/i.exec(text);
  if (!match) return { level: null, text };
  return {
    level: Number(match[1]) as TriageLevel,
    text: text.slice(match[0].length).trim(),
  };
}

/** The most relevant guide for a result, if any. */
export function primaryCategory(result: TriageResult): TriageCategory | null {
  return result.categories[0] ?? null;
}

/**
 * Guide ids for each category. `null` means the library has no specific guide
 * and the UI should not pretend it does.
 */
const GUIDE_BY_CATEGORY: Record<TriageCategory, string | null> = {
  cpr: "cpr",
  choking: "choking",
  "chest-pain": "chest-pain",
  stroke: "stroke",
  breathing: "breathing",
  bleeding: "bleeding",
  burns: "burns",
  fracture: "fracture",
  seizure: "seizure",
  allergy: "allergy",
  poisoning: "poisoning",
  heat: "heat",
  shock: "shock",
  drowning: "cpr",
  fainting: "fainting",
  "low-sugar": "low-sugar",
  "high-sugar": "high-sugar",
  "high-bp": "high-bp",
  "heart-racing": "heart-racing",
  fall: "fall",
  "mental-health": null,
  fire: "burns",
};

/**
 * The guide a person should see for this triage result. Unresponsiveness that
 * is not described as "not breathing" gets the recovery-position guide, because
 * telling a lay rescuer to start CPR on someone who is breathing would be wrong.
 */
export function guideIdForTriage(result: TriageResult): string | null {
  const matched = new Set(result.matched);
  if (matched.has("unresponsive") && !matched.has("not-breathing")) return "unconscious";
  for (const category of result.categories) {
    const id = GUIDE_BY_CATEGORY[category];
    if (id) return id;
  }
  return null;
}

/**
 * Source ids worth showing for this result. Kept short on purpose: a wall of
 * links is not a reference list a frightened person can use.
 */
export function sourceIdsForTriage(result: TriageResult): string[] {
  const ids = new Set<string>();
  const emergency = result.level >= 2;
  if (emergency) {
    ids.add("ifrc-first-aid");
    ids.add("who-emergency-care");
    ids.add("erss-112");
  } else {
    ids.add("ifrc-first-aid");
    ids.add("nhs-first-aid");
  }
  for (const category of result.categories) {
    if (category === "poisoning") ids.add("aiims-poison");
    if (category === "mental-health") ids.add("telemanas");
    if (category === "chest-pain" || category === "high-bp") ids.add("who-cvd");
    if (category === "low-sugar" || category === "high-sugar") ids.add("who-diabetes");
    if (category === "heat") ids.add("cdc-emergency");
  }
  return [...ids];
}

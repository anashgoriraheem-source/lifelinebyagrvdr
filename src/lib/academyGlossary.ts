import { ACADEMY_LESSONS, b, type Bi } from "@/data/academy";

/**
 * Bilingual medical dictionary.
 *
 * Entries come from two places: the curated core below, and every terminology
 * card the lessons already carry. That means the dictionary grows with the
 * curriculum automatically and can never disagree with a lesson's own
 * explanation of the same word.
 *
 * Meanings are plain-language and educational. Nothing here is a diagnosis.
 */

export interface GlossaryEntry {
  id: string;
  term: Bi;
  meaning: Bi;
  /** Spoken form in Devanagari for English terms, when it helps. */
  pronunciation?: Bi;
  system: Bi;
  example?: Bi;
  related: string[];
  /** Where the entry came from. */
  source: "core" | "lesson";
}

const slug = (value: string): string =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\u0900-\u097f]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);

const CORE: Omit<GlossaryEntry, "id" | "source">[] = [
  {
    term: b("Anatomy", "शरीर-रचना"),
    meaning: b("The study of the body's structure.", "शरीर की संरचना का अध्ययन।"),
    pronunciation: b("uh-NAT-uh-mee", "अनैटमी"),
    system: b("Whole body", "पूरा शरीर"),
    related: ["physiology", "organ"],
  },
  {
    term: b("Physiology", "शरीर-क्रिया विज्ञान"),
    meaning: b("The study of how the body's structures work.", "शरीर की संरचनाएँ कैसे काम करती हैं, इसका अध्ययन।"),
    pronunciation: b("fiz-ee-OL-uh-jee", "फ़िज़ियोलॉजी"),
    system: b("Whole body", "पूरा शरीर"),
    related: ["anatomy", "homeostasis"],
  },
  {
    term: b("Homeostasis", "आंतरिक संतुलन"),
    meaning: b("The body keeping temperature, water and chemistry close to a useful range.", "शरीर का तापमान, पानी और रसायन को उपयोगी सीमा के पास बनाए रखना।"),
    pronunciation: b("hoh-mee-oh-STAY-sis", "होमियोस्टेसिस"),
    system: b("Whole body", "पूरा शरीर"),
    related: ["dehydration", "fever"],
  },
  {
    term: b("Artery", "धमनी"),
    meaning: b("A blood vessel carrying blood away from the heart.", "हृदय से खून दूर ले जाने वाली रक्तवाहिका।"),
    pronunciation: b("AR-tuh-ree", "आर्टरी"),
    system: b("Circulation", "संचार"),
    example: b("The aorta is the largest artery.", "महाधमनी सबसे बड़ी धमनी है।"),
    related: ["vein", "blood pressure"],
  },
  {
    term: b("Vein", "शिरा"),
    meaning: b("A blood vessel carrying blood back towards the heart.", "खून को हृदय की ओर वापस लाने वाली रक्तवाहिका।"),
    pronunciation: b("vayn", "वेन"),
    system: b("Circulation", "संचार"),
    related: ["artery", "circulation"],
  },
  {
    term: b("Blood pressure", "रक्तचाप"),
    meaning: b("The force of blood against artery walls, written as two numbers.", "धमनी की दीवारों पर खून का दबाव, दो संख्याओं में लिखा जाता है।"),
    pronunciation: b("blud PRESH-ur", "ब्लड प्रेशर"),
    system: b("Circulation", "संचार"),
    example: b("120/80 mm Hg is a common adult reading.", "120/80 mm Hg एक आम वयस्क रीडिंग है।"),
    related: ["hypertension", "artery"],
  },
  {
    term: b("Hypertension", "उच्च रक्तचाप"),
    meaning: b("Blood pressure that stays higher than the range set for you.", "रक्तचाप का आपके लिए तय सीमा से ऊपर बने रहना।"),
    pronunciation: b("hy-pur-TEN-shun", "हाइपरटेंशन"),
    system: b("Circulation", "संचार"),
    related: ["blood pressure", "stroke"],
  },
  {
    term: b("Hypotension", "निम्न रक्तचाप"),
    meaning: b("Blood pressure low enough to cause dizziness or fainting.", "इतना कम रक्तचाप कि चक्कर या बेहोशी हो।"),
    pronunciation: b("hy-poh-TEN-shun", "हाइपोटेंशन"),
    system: b("Circulation", "संचार"),
    related: ["shock", "dehydration"],
  },
  {
    term: b("Tachycardia", "तेज़ धड़कन"),
    meaning: b("A heart rate faster than normal for the person and situation.", "व्यक्ति और स्थिति के अनुसार सामान्य से तेज़ हृदय गति।"),
    pronunciation: b("tak-ih-KAR-dee-uh", "टैकीकार्डिया"),
    system: b("Circulation", "संचार"),
    related: ["bradycardia", "palpitations"],
  },
  {
    term: b("Bradycardia", "धीमी धड़कन"),
    meaning: b("A heart rate slower than normal for the person and situation.", "व्यक्ति और स्थिति के अनुसार सामान्य से धीमी हृदय गति।"),
    pronunciation: b("brad-ih-KAR-dee-uh", "ब्रैडीकार्डिया"),
    system: b("Circulation", "संचार"),
    related: ["tachycardia"],
  },
  {
    term: b("Dyspnoea", "साँस फूलना"),
    meaning: b("Breathlessness or difficulty breathing.", "साँस लेने में तकलीफ़ या फूलना।"),
    pronunciation: b("disp-NEE-uh", "डिस्पनिया"),
    system: b("Breathing", "श्वसन"),
    related: ["asthma", "hypoxia"],
  },
  {
    term: b("Hypoxia", "ऑक्सीजन की कमी"),
    meaning: b("Not enough oxygen reaching the body's tissues.", "शरीर के ऊतकों तक पर्याप्त ऑक्सीजन न पहुँचना।"),
    pronunciation: b("hy-POK-see-uh", "हाइपोक्सिया"),
    system: b("Breathing", "श्वसन"),
    related: ["dyspnoea", "cyanosis"],
  },
  {
    term: b("Cyanosis", "नीलिमा"),
    meaning: b("A blue or grey tint to lips or skin from low oxygen.", "कम ऑक्सीजन से होंठ या त्वचा का नीला या धूसर होना।"),
    pronunciation: b("sy-uh-NOH-sis", "सायनोसिस"),
    system: b("Breathing", "श्वसन"),
    related: ["hypoxia"],
  },
  {
    term: b("Fever", "बुखार"),
    meaning: b("A body temperature higher than the person's normal, often from infection.", "व्यक्ति के सामान्य से ऊँचा शरीर तापमान, अक्सर संक्रमण से।"),
    system: b("Whole body", "पूरा शरीर"),
    related: ["infection", "dehydration"],
  },
  {
    term: b("Inflammation", "सूजन"),
    meaning: b("The body's local response to injury or infection: redness, heat, swelling and pain.", "चोट या संक्रमण पर शरीर की स्थानीय प्रतिक्रिया: लालिमा, गर्माहट, सूजन और दर्द।"),
    pronunciation: b("in-fluh-MAY-shun", "इन्फ्लेमेशन"),
    system: b("Immunity", "प्रतिरक्षा"),
    related: ["infection", "sepsis"],
  },
  {
    term: b("Infection", "संक्रमण"),
    meaning: b("A germ entering the body and multiplying.", "कीटाणु का शरीर में प्रवेश करके बढ़ना।"),
    system: b("Immunity", "प्रतिरक्षा"),
    related: ["inflammation", "antibiotic"],
  },
  {
    term: b("Sepsis", "सेप्सिस"),
    meaning: b("A dangerous whole-body response to infection that needs urgent care.", "संक्रमण की खतरनाक पूरे शरीर की प्रतिक्रिया, तुरंत इलाज चाहिए।"),
    pronunciation: b("SEP-sis", "सेप्सिस"),
    system: b("Immunity", "प्रतिरक्षा"),
    related: ["infection", "shock"],
  },
  {
    term: b("Antibiotic", "एंटीबायोटिक"),
    meaning: b("A medicine that treats bacterial infection; it does not treat viruses.", "जीवाणु संक्रमण का इलाज करने वाली दवा; विषाणु पर काम नहीं करती।"),
    pronunciation: b("an-tee-by-OT-ik", "एंटीबायोटिक"),
    system: b("Medicines", "दवाएँ"),
    related: ["infection", "resistance"],
  },
  {
    term: b("Vaccine", "टीका"),
    meaning: b("A preparation that trains the immune system without causing the disease.", "बीमारी पैदा किए बिना प्रतिरक्षा तंत्र को सिखाने वाली तैयारी।"),
    pronunciation: b("vak-SEEN", "वैक्सीन"),
    system: b("Immunity", "प्रतिरक्षा"),
    related: ["immunity", "antibody"],
  },
  {
    term: b("Dehydration", "पानी की कमी"),
    meaning: b("The body losing more water than it takes in.", "शरीर में पानी लेने से ज़्यादा निकलना।"),
    pronunciation: b("dee-hy-DRAY-shun", "डिहाइड्रेशन"),
    system: b("Whole body", "पूरा शरीर"),
    related: ["homeostasis", "hypotension"],
  },
  {
    term: b("Seizure", "दौरा"),
    meaning: b("A sudden burst of abnormal electrical activity in the brain.", "मस्तिष्क में अचानक असामान्य विद्युत गतिविधि।"),
    pronunciation: b("SEE-zhur", "सीज़र"),
    system: b("Nervous system", "तंत्रिका तंत्र"),
    related: ["epilepsy", "stroke"],
  },
  {
    term: b("Stroke", "स्ट्रोक"),
    meaning: b("Sudden loss of brain function when its blood supply is interrupted.", "मस्तिष्क को खून की पहुँच रुकने से अचानक दिमाग़ी काम का बंद होना।"),
    pronunciation: b("strohk", "स्ट्रोक"),
    system: b("Nervous system", "तंत्रिका तंत्र"),
    related: ["hypertension", "seizure"],
  },
  {
    term: b("Anaphylaxis", "एनाफिलैक्सिस"),
    meaning: b("A severe, fast, whole-body allergic reaction.", "तेज़, गंभीर, पूरे शरीर की एलर्जी प्रतिक्रिया।"),
    pronunciation: b("an-uh-fuh-LAK-sis", "एनाफिलैक्सिस"),
    system: b("Immunity", "प्रतिरक्षा"),
    related: ["allergy", "shock"],
  },
  {
    term: b("Shock", "शॉक"),
    meaning: b("Not enough blood reaching the organs, which can worsen quickly.", "अंगों तक पर्याप्त खून न पहुँचना, जो जल्दी बिगड़ सकता है।"),
    system: b("Circulation", "संचार"),
    related: ["hypotension", "sepsis"],
  },
  {
    term: b("Analgesic", "दर्द निवारक"),
    meaning: b("A medicine that reduces pain; it does not treat the cause.", "दर्द कम करने वाली दवा; कारण का इलाज नहीं करती।"),
    pronunciation: b("an-ul-JEE-zik", "एनाल्जेसिक"),
    system: b("Medicines", "दवाएँ"),
    related: ["antibiotic"],
  },
  {
    term: b("Epidemic", "महामारी"),
    meaning: b("More cases of a disease than expected in a place and time.", "किसी जगह और समय में बीमारी के अपेक्षा से ज़्यादा मामले।"),
    pronunciation: b("ep-ih-DEM-ik", "एपिडेमिक"),
    system: b("Public health", "जन स्वास्थ्य"),
    related: ["outbreak", "vaccine"],
  },
];

const coreEntries: GlossaryEntry[] = CORE.map((entry) => ({
  ...entry,
  id: `core:${slug(entry.term.en)}`,
  source: "core",
}));

const lessonEntries: GlossaryEntry[] = ACADEMY_LESSONS.flatMap((lesson) =>
  lesson.terms.map((term) => ({
    id: `lesson:${lesson.id}:${slug(term.term.en)}`,
    term: term.term,
    meaning: term.meaning,
    system: b("From a lesson", "एक पाठ से"),
    related: [],
    source: "lesson" as const,
  })),
);

/** Lesson entries win on an identical English term; they are the sourced copy. */
const byTerm = new Map<string, GlossaryEntry>();
for (const entry of coreEntries) byTerm.set(entry.term.en.toLowerCase(), entry);
for (const entry of lessonEntries) byTerm.set(entry.term.en.toLowerCase(), entry);

export const GLOSSARY: GlossaryEntry[] = [...byTerm.values()].sort((a, b) =>
  a.term.en.localeCompare(b.term.en),
);

const normalise = (value: string): string =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export function searchGlossary(query: string, limit = 20): GlossaryEntry[] {
  const needle = normalise(query);
  if (!needle) return GLOSSARY.slice(0, limit);
  // An exact or leading term match should be first; a word that merely appears
  // in a definition ("AED" mentions shock) should never outrank the term
  // itself. Array.prototype.sort is stable, so alphabetical order is kept
  // within each group.
  const rank = (entry: GlossaryEntry): number => {
    const termEn = normalise(entry.term.en);
    const termHi = normalise(entry.term.hi);
    if (termEn === needle || termHi === needle) return 0;
    if (termEn.startsWith(needle) || termHi.startsWith(needle)) return 1;
    if (termEn.includes(needle) || termHi.includes(needle)) return 2;
    const meaning = normalise(`${entry.meaning.en} ${entry.meaning.hi}`);
    return meaning.includes(needle) ? 3 : -1;
  };
  return GLOSSARY.map((entry) => ({ entry, rank: rank(entry) }))
    .filter((row) => row.rank >= 0)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map((row) => row.entry);
}

export function glossarySystemCount(): number {
  return new Set(GLOSSARY.map((entry) => entry.system.en)).size;
}

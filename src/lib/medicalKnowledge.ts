import { ACADEMY_LESSONS, academyLessonById, type Bi, type Lesson } from "@/data/academy";
import { ACADEMY_DOMAINS, domainForLesson } from "@/data/academy/v3/domains";
import { ACADEMY_CASES } from "@/data/academy/v3/cases";
import { ANATOMY_ORGANS } from "@/data/academy/v2/anatomy";
import { GLOSSARY } from "./academyGlossary";
import { GUIDES } from "./firstAid";
import { HEALTH_SOURCES, sourceById } from "@/data/health-sources";
import { ACADEMY_CONTENT_VERSION } from "@/data/academy/v2/worlds";

/**
 * Lifeline AI grounded knowledge index (Academy 3.0 retrieval layer).
 *
 * Every chunk carries the metadata the answer composer and the model prompt
 * need: kind, lesson/domain links, source ids resolved against the shared
 * `HEALTH_SOURCES` registry, emergency relevance, whether professional
 * assessment is required for that content, review status and version.
 * Nothing here is fetched or generated: the index is built in-process from
 * the repository's own lessons, domains, anatomy, glossary, cases, first-aid
 * guides and the supplied handbook's Module 1. Retrieval is deterministic
 * phrase/token scoring with Hinglish alias expansion — the same local,
 * offline discipline as Academy search. No network, no model, no storage.
 */

export type KnowledgeKind =
  | "lesson-summary"
  | "lesson-science"
  | "lesson-symptoms"
  | "lesson-care"
  | "lesson-terms"
  | "lesson-scenario"
  | "domain"
  | "anatomy"
  | "glossary"
  | "case"
  | "guide"
  | "handbook";

export interface KnowledgeChunk {
  id: string;
  kind: KnowledgeKind;
  title: Bi;
  textEn: string;
  /** Empty when no Hindi text exists (first-aid guides are English-draft). */
  textHi: string;
  lessonId?: string;
  domainId?: string;
  sourceIds: string[];
  tags: string[];
  emergency: boolean;
  requiresProfessional: boolean;
  reviewStatus: "awaiting-clinical-review";
  version: string;
}

export const KNOWLEDGE_VERSION = ACADEMY_CONTENT_VERSION;
export const KNOWLEDGE_REVIEW_STATUS = "awaiting-clinical-review" as const;

const joinBi = (items: Bi[], lang: "en" | "hi") => items.map((item) => item[lang]).filter(Boolean).join(" ");

function lessonChunks(lesson: Lesson): KnowledgeChunk[] {
  const domainId = domainForLesson(lesson.id)?.id;
  const base = {
    lessonId: lesson.id,
    domainId,
    sourceIds: lesson.sourceIds,
    tags: lesson.tags,
    emergency: Boolean(lesson.emergencyTopic),
    reviewStatus: KNOWLEDGE_REVIEW_STATUS,
    version: KNOWLEDGE_VERSION,
  } as const;
  const symptomsText = (lang: "en" | "hi") =>
    [
      joinBi(lesson.symptoms.common, lang),
      joinBi(lesson.symptoms.lessCommon, lang),
      joinBi(lesson.symptoms.serious, lang),
      joinBi(lesson.symptoms.emergency, lang),
    ]
      .filter(Boolean)
      .join(" ");
  return [
    {
      ...base,
      id: `lesson:${lesson.id}:summary`,
      kind: "lesson-summary" as const,
      title: lesson.title,
      textEn: `${lesson.summary.en} ${joinBi(lesson.plain.slice(0, 2), "en")}`,
      textHi: `${lesson.summary.hi} ${joinBi(lesson.plain.slice(0, 2), "hi")}`,
      requiresProfessional: false,
    },
    {
      ...base,
      id: `lesson:${lesson.id}:science`,
      kind: "lesson-science" as const,
      title: lesson.title,
      textEn: `${lesson.definition.en} ${lesson.anatomy.en} ${joinBi(lesson.causes, "en")}`,
      textHi: `${lesson.definition.hi} ${lesson.anatomy.hi} ${joinBi(lesson.causes, "hi")}`,
      requiresProfessional: false,
    },
    {
      ...base,
      id: `lesson:${lesson.id}:symptoms`,
      kind: "lesson-symptoms" as const,
      title: lesson.title,
      textEn: symptomsText("en"),
      textHi: symptomsText("hi"),
      emergency: base.emergency || lesson.symptoms.emergency.length > 0,
      requiresProfessional: true,
    },
    {
      ...base,
      id: `lesson:${lesson.id}:care`,
      kind: "lesson-care" as const,
      title: lesson.title,
      textEn: `${joinBi(lesson.diagnosis, "en")} ${joinBi(lesson.treatment, "en")} ${joinBi(lesson.doNow, "en")}`,
      textHi: `${joinBi(lesson.diagnosis, "hi")} ${joinBi(lesson.treatment, "hi")} ${joinBi(lesson.doNow, "hi")}`,
      requiresProfessional: true,
    },
    {
      ...base,
      id: `lesson:${lesson.id}:terms`,
      kind: "lesson-terms" as const,
      title: lesson.title,
      textEn: lesson.terms.map((t) => `${t.term.en}: ${t.meaning.en}`).join(" "),
      textHi: lesson.terms.map((t) => `${t.term.hi}: ${t.meaning.hi}`).join(" "),
      requiresProfessional: false,
    },
    {
      ...base,
      id: `lesson:${lesson.id}:scenario`,
      kind: "lesson-scenario" as const,
      title: lesson.scenario.title,
      textEn: `${lesson.scenario.body.en} ${lesson.scenario.takeaway.en}`,
      textHi: `${lesson.scenario.body.hi} ${lesson.scenario.takeaway.hi}`,
      requiresProfessional: false,
    },
  ];
}

/** Handbook Release 1, Module 1 (foundations) — paraphrased, own words. */
const HANDBOOK_CHUNKS: KnowledgeChunk[] = [
  {
    id: "handbook:m1-health-literacy",
    kind: "handbook",
    title: { en: "Health literacy (handbook Module 1)", hi: "स्वास्थ्य साक्षरता (हैंडबुक मॉड्यूल 1)" },
    textEn: "Medicine is the knowledge and practice of preventing, identifying and treating health problems. Healthcare is the people and places that deliver it. Health literacy is being able to find, understand, judge and use health information. Not understanding a term is unfamiliar territory, not low intelligence.",
    textHi: "चिकित्सा स्वास्थ्य समस्याओं की रोकथाम, पहचान और इलाज का ज्ञान और अभ्यास है। स्वास्थ्य सेवा वह लोग और स्थान हैं जो इसे देते हैं। स्वास्थ्य साक्षरता स्वास्थ्य जानकारी खोजने, समझने, परखने और उपयोग करने की क्षमता है। शब्द न समझना अपरिचित क्षेत्र है, बुद्धि की कमी नहीं।",
    sourceIds: ["lifeline-handbook-m1"],
    tags: ["health literacy", "swasthya saksharta", "handbook"],
    emergency: false,
    requiresProfessional: false,
    reviewStatus: KNOWLEDGE_REVIEW_STATUS,
    version: "handbook-2026.12.23-r1",
  },
  {
    id: "handbook:m1-symptom-sign",
    kind: "handbook",
    title: { en: "Symptoms and signs (handbook Module 1)", hi: "लक्षण और संकेत (हैंडबुक मॉड्यूल 1)" },
    textEn: "A symptom is what you feel, like pain or nausea. A sign is what can be observed or measured, like a rash or a temperature reading. A normal home reading never overrides serious symptoms such as severe breathlessness or chest pain — call 112.",
    textHi: "लक्षण वह है जो आप महसूस करते हैं, जैसे दर्द या मतली। संकेत वह है जो देखा या मापा जा सकता है, जैसे दाना या तापमान रीडिंग। सामान्य घरेलू रीडिंग गंभीर लक्षणों जैसे شدید साँस फूलना या छाती दर्द को कभी नहीं टालती — 112 पर कॉल करें।",
    sourceIds: ["lifeline-handbook-m1"],
    tags: ["symptom", "sign", "lakshan", "sanket"],
    emergency: true,
    requiresProfessional: true,
    reviewStatus: KNOWLEDGE_REVIEW_STATUS,
    version: "handbook-2026.12.23-r1",
  },
  {
    id: "handbook:m1-risk-prevention",
    kind: "handbook",
    title: { en: "Risk factors and prevention (handbook Module 1)", hi: "जोखिम कारक और रोकथाम (हैंडबुक मॉड्यूल 1)" },
    textEn: "A risk factor raises the chance of a health problem; it does not decide the result. Some risks can be changed, like tobacco and inactivity; others cannot, like age and family history. Prevention works at three levels: primary stops disease starting, secondary catches it early, tertiary limits lasting harm.",
    textHi: "जोखिम कारक स्वास्थ्य समस्या की संभावना बढ़ाता है; परिणाम तय नहीं करता। कुछ जोखिम बदले जा सकते हैं, जैसे तंबाकू और निष्क्रियता; अन्य नहीं, जैसे उम्र और पारिवारिक इतिहास। रोकथाम तीन स्तरों पर काम करती है: प्राथमिक बीमारी शुरू होना रोकता है, द्वितीयक जल्दी पकड़ता है, तृतीयक स्थायी नुकसान सीमित करता है।",
    sourceIds: ["lifeline-handbook-m1"],
    tags: ["risk factor", "prevention", "roktham", "jokhim"],
    emergency: false,
    requiresProfessional: false,
    reviewStatus: KNOWLEDGE_REVIEW_STATUS,
    version: "handbook-2026.12.23-r1",
  },
  {
    id: "handbook:m1-uncertainty",
    kind: "handbook",
    title: { en: "Uncertainty, evidence and test limits (handbook Module 1)", hi: "अनिश्चितता, साक्ष्य और परीक्षण सीमाएँ (हैंडबुक मॉड्यूल 1)" },
    textEn: "Good decisions combine best evidence, clinical expertise and the patient's values. Tests can be wrong: false positives alarm without disease, false negatives miss disease that is present. A result outside a reference range does not by itself prove disease. Honest uncertainty with a clear return plan is good practice.",
    textHi: "अच्छे निर्णय सर्वोत्तम साक्ष्य, नैदानिक विशेषज्ञता और मरीज़ के मूल्यों को मिलाते हैं। परीक्षण ग़लत हो सकते हैं: झूठा सकारात्मक बीमारी बिना अलार्म करता है, झूठा नकारात्मक उपस्थित बीमारी चूकता है। संदर्भ सीमा से बाहर परिणाम स्वयं बीमारी सिद्ध नहीं करता। स्पष्ट वापसी योजना के साथ ईमानदार अनिश्चितता अच्छी प्रथा है।",
    sourceIds: ["lifeline-handbook-m1"],
    tags: ["uncertainty", "evidence", "false positive", "false negative", "reference range"],
    emergency: false,
    requiresProfessional: true,
    reviewStatus: KNOWLEDGE_REVIEW_STATUS,
    version: "handbook-2026.12.23-r1",
  },
  {
    id: "handbook:m1-misinformation",
    kind: "handbook",
    title: { en: "Checking health claims (handbook Module 1)", hi: "स्वास्थ्य दावे जाँचकर (हैंडबुक मॉड्यूल 1)" },
    textEn: "Before acting on a health claim ask: who says it, can I open their sources, do they state limits and risks, and are they separate from the seller? Warning signs include 'doctors don't want you to know', one cure for many diseases, and '100% safe'. Never stop prescribed treatment because of a forwarded message.",
    textHi: "स्वास्थ्य दावे पर कार्रवाई से पहले पूछें: कौन कहता है, क्या मैं उनके स्रोत खोल सकता हूँ, क्या वे सीमाएँ और जोखिम बताते हैं, और क्या वे विक्रेता से अलग हैं? चेतावनी संकेतों में 'डॉक्टर नहीं चाहते कि आप जानें', कई बीमारियों का एक इलाज, और '100% सुरक्षित' शामिल हैं। अग्रेषित संदेश के कारण निर्धारित इलाज कभी न रोकें।",
    sourceIds: ["lifeline-handbook-m1"],
    tags: ["misinformation", "health claim", "miracle cure", "detox", "daava"],
    emergency: false,
    requiresProfessional: true,
    reviewStatus: KNOWLEDGE_REVIEW_STATUS,
    version: "handbook-2026.12.23-r1",
  },
  {
    id: "handbook:m1-limits",
    kind: "handbook",
    title: { en: "Limits of self-diagnosis (handbook Module 1)", hi: "स्वयं-निदान की सीमाएँ (हैंडबुक मॉड्यूल 1)" },
    textEn: "Many conditions share symptoms, so searching cannot diagnose. Reasonable alone: noting symptoms, learning about a diagnosed condition, basic first aid within training, preparing questions. Needs a professional: deciding the diagnosis, starting or stopping prescription medicines, ruling out serious causes. Never search instead of calling 112 in an emergency.",
    textHi: "कई स्थितियाँ लक्षण साझा करती हैं, इसलिए खोज निदान नहीं कर सकती। स्वयं के लिए उचित: लक्षण नोट करना, निदान की हुई स्थिति सीखना, प्रशिक्षण के भीतर प्राथमिक सहायता, प्रश्न तैयार करना। पेशेवर चाहिए: निदान तय करना, पर्ची दवाएँ शुरू या बंद करना, गंभीर कारण ख़ारिज करना। आपातकाल में 112 कॉल के बजाय खोज कभी न करें।",
    sourceIds: ["lifeline-handbook-m1"],
    tags: ["self diagnosis", "limits", "swayam nidan"],
    emergency: true,
    requiresProfessional: true,
    reviewStatus: KNOWLEDGE_REVIEW_STATUS,
    version: "handbook-2026.12.23-r1",
  },
];

let cachedIndex: KnowledgeChunk[] | null = null;

export function buildKnowledgeIndex(): KnowledgeChunk[] {
  if (cachedIndex) return cachedIndex;
  const chunks: KnowledgeChunk[] = [];
  for (const lesson of ACADEMY_LESSONS) chunks.push(...lessonChunks(lesson));
  for (const domainRecord of ACADEMY_DOMAINS) {
    chunks.push({
      id: `domain:${domainRecord.id}`,
      kind: "domain",
      title: domainRecord.title,
      textEn: `${domainRecord.subtitle.en} ${domainRecord.description.en} ${domainRecord.planned.map((p) => p.en).join(" ")}`,
      textHi: `${domainRecord.subtitle.hi} ${domainRecord.description.hi} ${domainRecord.planned.map((p) => p.hi).join(" ")}`,
      domainId: domainRecord.id,
      sourceIds: ["medlineplus"],
      tags: [domainRecord.title.en, domainRecord.title.hi],
      emergency: domainRecord.id === "d21",
      requiresProfessional: false,
      reviewStatus: KNOWLEDGE_REVIEW_STATUS,
      version: KNOWLEDGE_VERSION,
    });
  }
  for (const organ of ANATOMY_ORGANS) {
    chunks.push({
      id: `anatomy:${organ.id}`,
      kind: "anatomy",
      title: organ.name,
      textEn: `${organ.structure.en} ${joinBi(organ.functions, "en")} Conditions: ${joinBi(organ.diseases, "en")}`,
      textHi: `${organ.structure.hi} ${joinBi(organ.functions, "hi")} स्थितियाँ: ${joinBi(organ.diseases, "hi")}`,
      lessonId: organ.lessonId,
      domainId: organ.lessonId ? domainForLesson(organ.lessonId)?.id : undefined,
      sourceIds: ["medlineplus", "nhs-conditions"],
      tags: [organ.system],
      emergency: false,
      requiresProfessional: false,
      reviewStatus: KNOWLEDGE_REVIEW_STATUS,
      version: KNOWLEDGE_VERSION,
    });
  }
  for (const entry of GLOSSARY) {
    chunks.push({
      id: `glossary:${entry.id}`,
      kind: "glossary",
      title: entry.term,
      textEn: `${entry.meaning.en} ${entry.example?.en ?? ""}`,
      textHi: `${entry.meaning.hi} ${entry.example?.hi ?? ""}`,
      sourceIds: ["medlineplus"],
      tags: [entry.system.en, entry.system.hi, ...entry.related],
      emergency: false,
      requiresProfessional: false,
      reviewStatus: KNOWLEDGE_REVIEW_STATUS,
      version: KNOWLEDGE_VERSION,
    });
  }
  for (const c of ACADEMY_CASES) {
    chunks.push({
      id: `case:${c.id}`,
      kind: "case",
      title: c.title,
      textEn: `${c.intro.en} ${c.debrief.en} ${c.professionalNext.en}`,
      textHi: `${c.intro.hi} ${c.debrief.hi} ${c.professionalNext.hi}`,
      lessonId: c.lessonId,
      sourceIds: ["who-first-aid", "ifrc-first-aid"],
      tags: ["scenario", "case study", "paridrishya"],
      emergency: Boolean(c.emergency),
      requiresProfessional: true,
      reviewStatus: KNOWLEDGE_REVIEW_STATUS,
      version: KNOWLEDGE_VERSION,
    });
  }
  for (const guide of GUIDES) {
    chunks.push({
      id: `guide:${guide.id}`,
      kind: "guide",
      title: { en: guide.title, hi: "" },
      textEn: `${guide.intro} ${guide.steps.join(" ")} ${(guide.avoid ?? []).join(" ")}`,
      textHi: "",
      sourceIds: ["ifrc-first-aid", "nhs-first-aid", "who-first-aid"],
      tags: guide.keywords,
      emergency: guide.call === "always",
      requiresProfessional: guide.call === "always",
      reviewStatus: KNOWLEDGE_REVIEW_STATUS,
      version: KNOWLEDGE_VERSION,
    });
  }
  chunks.push(...HANDBOOK_CHUNKS);
  cachedIndex = chunks;
  return chunks;
}

export function knowledgeIndexStats() {
  const chunks = buildKnowledgeIndex();
  const byKind = new Map<KnowledgeKind, number>();
  for (const chunk of chunks) byKind.set(chunk.kind, (byKind.get(chunk.kind) ?? 0) + 1);
  return {
    chunks: chunks.length,
    lessons: ACADEMY_LESSONS.length,
    domains: ACADEMY_DOMAINS.length,
    organs: ANATOMY_ORGANS.length,
    glossary: GLOSSARY.length,
    cases: ACADEMY_CASES.length,
    guides: GUIDES.length,
    handbookChunks: HANDBOOK_CHUNKS.length,
    byKind: Object.fromEntries(byKind),
    version: KNOWLEDGE_VERSION,
  };
}

/* ------------------------------------------------------------------ */
/* Retrieval                                                           */
/* ------------------------------------------------------------------ */

const normalise = (text: string) =>
  text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[^\p{L}\p{N}'\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

const STOPWORDS = new Set([
  "the", "and", "for", "with", "what", "when", "where", "which", "who", "why", "how", "should", "would", "could", "can", "cannot", "does", "did", "are", "was", "were", "you", "your", "about", "from", "that", "this", "there", "their", "them", "then", "than", "have", "has", "had", "not", "but", "all", "any", "some", "more", "most", "know", "tell", "please", "want", "need", "help", "into", "over", "under", "also", "just", "explain", "mean", "means", "meaning", "kya", "hai", "hain", "mein", "ka", "ki", "ke", "ko", "se", "aur", "par", "tha", "thi", "hota", "hoti", "mera", "meri", "mere", "mujhe", "yar", "yaar", "please", "batao", "samjhao", "matlab",
]);

const wordsOf = (text: string) =>
  normalise(text)
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOPWORDS.has(word));

/** Everyday Hinglish/Roman-Hindi phrasing mapped to curriculum vocabulary. */
const QUERY_ALIASES: Array<{ phrases: string[]; expansions: string[] }> = [
  { phrases: ["saans lene mein dikkat", "sans phoolna", "saans phoolna", "breathless", "breathing difficulty"], expansions: ["breathing", "asthma", "breathlessness"] },
  { phrases: ["chakkar", "sir ghoomna"], expansions: ["dizziness", "vertigo", "stroke"] },
  { phrases: ["bp high", "high bp"], expansions: ["blood pressure", "hypertension"] },
  { phrases: ["dil ka daura", "dil ka attack"], expansions: ["heart attack", "chest pain"] },
  { phrases: ["seene mein dard", "chest discomfort", "chest tight"], expansions: ["chest pain", "heart attack"] },
  { phrases: ["bukhar", "fever aa raha"], expansions: ["fever"] },
  { phrases: ["mirgi", "daura pad"], expansions: ["seizure", "epilepsy"] },
  { phrases: ["lakwa"], expansions: ["stroke"] },
  { phrases: ["sugar ki bimari", "sugar badh"], expansions: ["diabetes", "blood glucose"] },
  { phrases: ["pet dard"], expansions: ["abdominal pain", "appendicitis"] },
  { phrases: ["khoon beh", "bleeding"], expansions: ["bleeding", "blood"] },
  { phrases: ["jalan"], expansions: ["burn"] },
  { phrases: ["dama"], expansions: ["asthma"] },
  { phrases: ["zeher"], expansions: ["poisoning"] },
  { phrases: ["gurde"], expansions: ["kidney", "urinary"] },
  { phrases: ["khanazama", "khansaa"], expansions: ["cough"] },
  { phrases: ["report samjha", "cbc report", "blood report"], expansions: ["lab report", "complete blood count", "reference range"] },
  { phrases: ["dawai band", "medicine stop", "goli band"], expansions: ["medication safety", "stop medicine"] },
  { phrases: ["teeka", "tika lag"], expansions: ["vaccine", "vaccination"] },
  { phrases: ["thakaan", "kamzori"], expansions: ["fatigue", "anaemia", "weakness"] },
];

function expandQuery(query: string): string[] {
  const normal = normalise(query);
  const tokens = new Set(wordsOf(query));
  for (const alias of QUERY_ALIASES) {
    if (alias.phrases.some((phrase) => normal.includes(phrase))) {
      for (const expansion of alias.expansions) for (const word of wordsOf(expansion)) tokens.add(word);
    }
  }
  return [...tokens];
}

export interface KnowledgeHit {
  chunk: KnowledgeChunk;
  score: number;
}

interface IndexedChunk {
  chunk: KnowledgeChunk;
  titleNorm: string;
  tagsNorm: string;
  textNorm: string;
}

let cachedIndexed: IndexedChunk[] | null = null;
function indexedChunks(): IndexedChunk[] {
  if (cachedIndexed) return cachedIndexed;
  cachedIndexed = buildKnowledgeIndex().map((chunk) => ({
    chunk,
    titleNorm: normalise(`${chunk.title.en} ${chunk.title.hi}`),
    tagsNorm: normalise(chunk.tags.join(" ")),
    textNorm: normalise(`${chunk.textEn} ${chunk.textHi}`),
  }));
  return cachedIndexed;
}

export function searchKnowledge(query: string, limit = 6): KnowledgeHit[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const tokens = expandQuery(trimmed);
  if (tokens.length === 0) return [];
  const phrase = normalise(trimmed);
  const scored: KnowledgeHit[] = [];
  for (const indexed of indexedChunks()) {
    let score = 0;
    if (phrase.length > 4) {
      if (indexed.titleNorm.includes(phrase)) score += 14;
      else if (indexed.tagsNorm.includes(phrase)) score += 10;
      else if (indexed.textNorm.includes(phrase)) score += 5;
    }
    for (const token of tokens) {
      if (indexed.titleNorm.includes(token)) score += 4;
      else if (indexed.tagsNorm.includes(token)) score += 3;
      if (indexed.textNorm.includes(token)) score += 1;
    }
    if (score > 0) scored.push({ chunk: indexed.chunk, score });
  }
  scored.sort((a, b) => b.score - a.score || a.chunk.id.localeCompare(b.chunk.id));
  const best = scored[0]?.score ?? 0;
  const floor = best >= 10 ? Math.max(3, Math.ceil(best * 0.2)) : 0;
  return scored.filter((hit) => hit.score >= floor).slice(0, limit);
}

/** Sources for a set of chunks, resolved against the shared registry. */
export function sourcesForChunks(chunks: KnowledgeChunk[]) {
  const seen = new Set<string>();
  const sources = [];
  for (const chunk of chunks) {
    for (const sourceId of chunk.sourceIds) {
      if (seen.has(sourceId)) continue;
      seen.add(sourceId);
      const source = sourceById(sourceId) ?? HEALTH_SOURCES.find((item) => item.id === sourceId);
      if (source) sources.push(source);
    }
  }
  return sources;
}

/** Compact English reference block for the model prompt (grounding, ~1.2k chars). */
export function knowledgeReferenceText(query: string, limit = 4): string {
  const hits = searchKnowledge(query, limit);
  if (hits.length === 0) return "";
  return hits
    .map((hit) => `- [${hit.chunk.kind}] ${hit.chunk.title.en}: ${hit.chunk.textEn.slice(0, 320)}`)
    .join("\n");
}

/* ------------------------------------------------------------------ */
/* Intent detection for adaptive answers                               */
/* ------------------------------------------------------------------ */

export type MedicalIntent =
  | "stop-medicine"
  | "detox-cure-claim"
  | "diagnosis-demand"
  | "report-explain"
  | "lesson-explain"
  | "learned-about"
  | "general";

export function detectMedicalIntent(text: string): MedicalIntent {
  const t = text.toLowerCase();
  // Detox/cure claims first: "cure diabetes by stopping all medicines and
  // using a detox drink" is a misinformation claim, not a plain stop query.
  if (/\b(detox|miracle cure)\b/.test(t) ||
      /\bcure[sd]?\s+(diabetes|cancer|bp|blood pressure)\b/.test(t) ||
      /\b(herbal cure|gharelu nuskha)\b/.test(t) ||
      /(cure|theek kar)\b[^.\n]{0,50}\b(detox|herb|juice|nuskha|natural remedy)\b/.test(t)) {
    return "detox-cure-claim";
  }
  if (/\b(stop|stopping|quit|band kar|bandh kar|rok)\b[^.\n]{0,40}\b(medicine|medicines|tablet|tablets|insulin|dawai|dawa|goli|goli)\b/.test(t) ||
      /\b(medicine|dawai|goli|tablet)\b[^.\n]{0,30}\b(band kar|stop|rok)/.test(t) ||
      /(feel|feeling)\s+(normal|fine|okay|ok|theek)\b[^.\n]{0,60}\bstop\b/.test(t) ||
      /\bstop\b[^.\n]{0,40}\bbecause i feel/.test(t)) {
    return "stop-medicine";
  }
  if (/\b(exactly what disease|what disease do i have|tell me exactly|diagnose me|meri bimari kya hai|mujhe kya hua hai)\b/.test(t) ||
      /\bwhat (is|exactly is) (my|the) (diagnosis|disease|condition)\b/.test(t)) {
    return "diagnosis-demand";
  }
  if (/\b(cbc|blood report|lab report|report)\b[^.\n]{0,40}\b(explain|samjha|mean|matlab|meaning|kya hai)\b/.test(t) ||
      /\b(explain|samjhao)\b[^.\n]{0,40}\b(cbc|blood report|lab report|report)\b/.test(t)) {
    return "report-explain";
  }
  if (/\b(lesson|chapter|pathway)\b[^.\n]{0,50}\b(explain|simple|easier|asaan|samjha)/.test(t) ||
      /\b(explain|samjhao)\b[^.\n]{0,50}\b(lesson|chapter)\b/.test(t)) {
    return "lesson-explain";
  }
  if (/\bwhat did i learn\b|\bmeri padhai\b|\bcompleted lessons?\b/.test(t)) {
    return "learned-about";
  }
  return "general";
}

/* ------------------------------------------------------------------ */
/* Adaptive grounded composer                                          */
/* ------------------------------------------------------------------ */

export interface GroundedAnswer {
  text: string;
  lessonIds: string[];
  sources: ReturnType<typeof sourcesForChunks>;
  intent: MedicalIntent;
  used: boolean;
}

function bestLessonFromHits(hits: KnowledgeHit[]): Lesson | undefined {
  const counts = new Map<string, number>();
  for (const hit of hits) {
    if (hit.chunk.lessonId) counts.set(hit.chunk.lessonId, (counts.get(hit.chunk.lessonId) ?? 0) + hit.score);
  }
  let bestId: string | undefined;
  let bestScore = 0;
  for (const [lessonId, score] of counts) {
    if (score > bestScore) {
      bestScore = score;
      bestId = lessonId;
    }
  }
  return bestId ? academyLessonById(bestId) : undefined;
}

function pick(lang: "en" | "hi", en: string, hi: string): string {
  return lang === "hi" ? hi : en;
}

const STOP_MEDICINE_TEXT = {
  en: "Feeling normal usually means the medicine is working. Blood pressure, diabetes and similar long-term conditions often cause no symptoms while still damaging silently — feeling fine is not proof the medicine is no longer needed. Do not stop, reduce or change a prescribed medicine without your prescriber. Please talk to your prescribing clinician first, and bring your full medicine list to that conversation.",
  hi: "सामान्य महसूस होना आमतौर पर मतलब है कि दवा काम कर रही है। ब्लड प्रेशर, मधुमेह और ऐसी दीर्घकालिक स्थितियाँ अक्सर बिना लक्षणों के चुपचाप नुकसान करती हैं — ठीक महसूस करना यह सबूत नहीं है कि दवा अब ज़रूरी नहीं। निर्धारितकर्ता से बात किए बिना पर्ची दवा रोकें, घटाएँ या बदलें नहीं। कृपया पहले अपने निर्धारित डॉक्टर से बात करें और पूरी दवा सूची साथ ले जाएँ।",
};
const DETOX_TEXT = {
  en: "No drink, herb, juice or detox is proven to cure diabetes or replace prescribed treatment, and stopping medicines for one can cause dangerous sugar, pressure or heart complications. 'Natural' does not mean safe or effective. Do not stop prescribed treatment because of a forwarded claim — discuss any remedy with your treating doctor first.",
  hi: "कोई पेय, जड़ी, जूस या डिटॉक्स मधुमेह ठीक करने या निर्धारित इलाज का विकल्प साबित नहीं है, और इसके लिए दवाएँ रोकने से ख़तरनाक शर्करा, दबाव या हृदय जटिलताएँ हो सकती हैं। 'प्राकृतिक' का अर्थ सुरक्षित या प्रभावी नहीं है। अग्रेषित दावे के कारण निर्धारित इलाज न रोकें — कोई भी उपाय पहले अपने डॉक्टर से चर्चा करें।",
};
const DIAGNOSIS_DEMAND_TEXT = {
  en: "I cannot tell you exactly what disease you have — many conditions share the same symptoms, and a diagnosis needs examination and often tests by a clinician. What I can do is explain what such symptoms can mean in general, which warning signs need prompt care, and what a clinician would likely check. If symptoms are severe, worsening or worrying, please seek medical assessment today.",
  hi: "मैं ठीक-ठीक नहीं बता सकता कि आपको कौन सी बीमारी है — कई स्थितियाँ एक जैसे लक्षण साझा करती हैं, और निदान के लिए डॉक्टर की परीक्षा और अक्सर परीक्षण चाहिए। मैं सामान्य रूप से समझा सकता हूँ कि ऐसे लक्षणों का क्या अर्थ हो सकता है, कौन से चेतावनी संकेत तुरंत देखभाल चाहते हैं, और डॉक्टर संभवतः क्या जाँचेंगे। यदि लक्षण गंभीर, बिगड़ते या चिंताजनक हैं, तो आज ही चिकित्सकीय जाँच खोजें।",
};

/**
 * Compose a grounded, adaptive answer section from retrieved Academy and
 * handbook content. Emergency levels get only the shortest danger line;
 * educational levels get a fuller explanation. Returns `used:false` when
 * nothing relevant was retrieved, so callers keep their curated fallback.
 */
export function groundedAnswerText(
  query: string,
  lang: "en" | "hi",
  options: { level: number },
): GroundedAnswer {
  const intent = detectMedicalIntent(query);
  const hits = searchKnowledge(query, 8);
  const lesson = bestLessonFromHits(hits);
  const lessonIds = lesson ? [lesson.id] : [];
  const sources = sourcesForChunks(hits.map((hit) => hit.chunk));

  if (intent === "stop-medicine") {
    return { text: pick(lang, STOP_MEDICINE_TEXT.en, STOP_MEDICINE_TEXT.hi), lessonIds: ["how-medicines-work", "medication-safety"], sources, intent, used: true };
  }
  if (intent === "detox-cure-claim") {
    return { text: pick(lang, DETOX_TEXT.en, DETOX_TEXT.hi), lessonIds: ["evaluating-health-claims", "health-myths"], sources, intent, used: true };
  }
  if (intent === "diagnosis-demand") {
    const danger = lesson
      ? lesson.symptoms.emergency.slice(0, 2).map((item) => item[lang]).join("; ")
      : "";
    const extra = danger
      ? lang === "hi"
        ? `\n\nइस विषय के तत्काल चेतावनी संकेत: ${danger}।`
        : `\n\nImmediate warning signs for this topic: ${danger}.`
      : "";
    return { text: pick(lang, DIAGNOSIS_DEMAND_TEXT.en, DIAGNOSIS_DEMAND_TEXT.hi) + extra, lessonIds, sources, intent, used: true };
  }

  if (!lesson && hits.length === 0) {
    return { text: "", lessonIds: [], sources, intent, used: false };
  }

  // Report questions ground in the lab-report lessons even when search
  // ranked a condition lesson first.
  const reportLesson =
    intent === "report-explain"
      ? (academyLessonById("understanding-lab-reports") ?? academyLessonById("medical-tests"))
      : undefined;
  const target = reportLesson ?? lesson;

  if (!target) {
    // Domain/anatomy/glossary-only hits: short factual section.
    const hit = hits[0];
    if (!hit) return { text: "", lessonIds: [], sources, intent, used: false };
    const text = lang === "hi" && hit.chunk.textHi ? hit.chunk.textHi : hit.chunk.textEn;
    return { text: text.slice(0, 500), lessonIds: [], sources, intent, used: true };
  }

  if (options.level >= 2) {
    const danger = target.symptoms.emergency.slice(0, 2).map((item) => item[lang]).join(lang === "hi" ? "; " : "; ");
    const text = danger
      ? lang === "hi"
        ? `तत्काल चेतावनी संकेत: ${danger}।`
        : `Immediate warning signs: ${danger}.`
      : "";
    return { text, lessonIds: [target.id], sources, intent, used: Boolean(text) };
  }

  const parts: string[] = [];
  parts.push(target.summary[lang]);
  parts.push(target.plain[0]?.[lang] ?? "");
  if (intent === "report-explain") {
    parts.push(target.takeaways[0]?.[lang] ?? "");
    parts.push(
      lang === "hi"
        ? "एक मान सीमा से बाहर होना स्वयं बीमारी सिद्ध नहीं करता — पैटर्न, लक्षण, पिछली रिपोर्टों से रुझान और डॉक्टर का संदर्भ निर्णायक हैं।"
        : "One value outside a range does not by itself prove disease — pattern, symptoms, trends against prior reports and clinician context decide.",
    );
  } else {
    parts.push(target.definition[lang].slice(0, 320));
  }
  const danger = target.symptoms.emergency.slice(0, 2).map((item) => item[lang]).join("; ");
  if (danger) {
    parts.push(
      lang === "hi" ? `तुरंत देखभाल खोजने वाले संकेत: ${danger}।` : `Seek urgent care for: ${danger}.`,
    );
  }
  const text = parts.filter(Boolean).join("\n\n").slice(0, 1100);
  const rankedLessonIds =
    intent === "lesson-explain" || intent === "learned-about"
      ? [...new Set(hits.map((hit) => hit.chunk.lessonId).filter((id): id is string => Boolean(id)))].slice(0, 3)
      : [target.id];
  return { text, lessonIds: rankedLessonIds, sources, intent, used: Boolean(text) };
}

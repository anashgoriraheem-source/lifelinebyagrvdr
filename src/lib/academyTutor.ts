import { academyLessonById, b, type Bi, type Lesson } from "@/data/academy";
import { GLOSSARY } from "@/lib/academyGlossary";
import { searchAcademy } from "@/lib/academy";
import {
  dueRevisionItems,
  weakAreas,
  type Academy2Profile,
} from "@/lib/academy2";
import { classifyEmergency } from "@/lib/triage";

/**
 * Learning-only Academy tutor.
 *
 * This is deliberately separate from the emergency assistant: it reads the
 * published Academy lessons and dictionary on-device, never gives urgent
 * first-aid instructions, never diagnoses or prescribes, and never writes
 * progress or calls an emergency workflow. An emergency phrase stops the
 * lesson answer and points the learner to Emergency Mode / local emergency
 * services instead.
 *
 * No model provider is required or implied. Every sentence comes from the
 * curated bilingual lesson text or the dictionary entry it cites.
 */

export type AcademyTutorKind =
  | "emergency"
  | "lesson"
  | "glossary"
  | "revision"
  | "not-found"
  | "help";

export interface AcademyTutorLessonRef {
  lessonId: string;
  title: Bi;
  reason: Bi;
}

export interface AcademyTutorFollowUp {
  label: Bi;
  query: string;
}

export interface AcademyTutorAnswer {
  kind: AcademyTutorKind;
  emergency: boolean;
  /**
   * True when the question names an emergency topic in a learning context
   * (for example "what is a heart attack"). The answer stays educational but
   * must show the emergency call panel as well.
   */
  emergencyNotice?: boolean;
  triageLevel: number;
  title: Bi;
  paragraphs: Bi[];
  terms: { term: Bi; meaning: Bi }[];
  lessons: AcademyTutorLessonRef[];
  followUps: AcademyTutorFollowUp[];
}

export interface AcademyTutorOptions {
  /** Optional lesson the learner is currently reading. */
  lessonId?: string;
  /** Used only to suggest revision; never modified by the tutor. */
  profile?: Academy2Profile;
  now?: Date;
}

const FOLLOW_UPS: AcademyTutorFollowUp[] = [
  { label: b("Explain this lesson simply", "यह पाठ सरल भाषा में समझाएँ"), query: "explain this lesson simply" },
  { label: b("Give me a short summary", "संक्षिप्त सारांश दें"), query: "short summary" },
  { label: b("What should I revise?", "मुझे क्या दोहराना चाहिए?"), query: "what should I revise" },
  { label: b("Find a lesson about the heart", "हृदय पर पाठ खोजें"), query: "heart" },
];

const REVISION_INTENT =
  /\b(revis|revise|revision|weak|progress|feedback|quiz me|test me|practice)\b|दोहर|कमजोर|कमज़ोर|प्रगति|अभ्यास|प्रतिक्रिया/i;
const EXPLAIN_CONTEXT =
  /\b(this lesson|this chapter|this topic|explain|summary|summarise|summarize|simply|understand|simple)\b|इस पाठ|इस अध्याय|इस विषय|सरल|सारांश|समझा|समझाएँ|समझाओ/i;

const normalise = (text: string) =>
  text
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[?!.,;:]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function findGlossaryTerm(query: string) {
  const needle = normalise(query);
  if (!needle) return undefined;
  let best: (typeof GLOSSARY)[number] | undefined;
  let bestLength = 0;
  for (const entry of GLOSSARY) {
    const en = normalise(entry.term.en);
    const hi = normalise(entry.term.hi);
    const matchesEn =
      en.length >= 3 && (en === needle || needle.includes(en) || (needle.length >= 4 && en.startsWith(needle)));
    const matchesHi =
      hi.length >= 3 && (hi === needle || needle.includes(hi) || (needle.length >= 2 && hi.startsWith(needle)));
    if (!matchesEn && !matchesHi) continue;
    const length = Math.max(matchesEn ? en.length : 0, matchesHi ? hi.length : 0);
    if (length > bestLength) {
      best = entry;
      bestLength = length;
    }
  }
  return best;
}

function lessonRef(lesson: Lesson, reason: Bi): AcademyTutorLessonRef {
  return { lessonId: lesson.id, title: lesson.title, reason };
}

function followUpsFor(kind: AcademyTutorKind): AcademyTutorFollowUp[] {
  if (kind === "emergency") return [];
  if (kind === "lesson") return FOLLOW_UPS.slice(0, 3);
  if (kind === "revision") {
    return [
      FOLLOW_UPS[0],
      { label: b("Find a lesson about the heart", "हृदय पर पाठ खोजें"), query: "heart" },
    ];
  }
  return FOLLOW_UPS;
}

function revisionAnswer(
  query: string,
  profile: Academy2Profile | undefined,
  now: Date,
): AcademyTutorAnswer {
  if (!profile) {
    return {
      kind: "revision",
      emergency: false,
      triageLevel: 0,
      title: b("Your revision plan", "आपकी दोहराव योजना"),
      paragraphs: [
        b(
          "Start a lesson or complete a knowledge check and the Academy will list what needs revision here.",
          "कोई पाठ शुरू करें या ज्ञान जाँच पूरी करें; अकादमी यहाँ दोहराने योग्य विषय दिखाएगी।",
        ),
      ],
      terms: [],
      lessons: [],
      followUps: followUpsFor("revision"),
    };
  }
  const due = dueRevisionItems(profile, now);
  const weak = weakAreas(profile, now, 3);
  const lessonIds: string[] = [];
  const lessons: AcademyTutorLessonRef[] = [];
  for (const row of weak) lessonIds.push(row.lesson.id);
  for (const row of due) lessonIds.push(row.lessonId);
  for (const id of lessonIds) {
    const lesson = academyLessonById(id);
    if (!lesson || lessons.some((ref) => ref.lessonId === id)) continue;
    lessons.push(lessonRef(lesson, b("Needs revision", "दोहराव चाहिए")));
    if (lessons.length >= 4) break;
  }

  const paragraphs: Bi[] = [];
  if (due.length === 0 && weak.length === 0) {
    paragraphs.push(
      b(
        "No revision is due right now. Continue the next lesson or try a practice scenario to keep learning.",
        "अभी कोई दोहराव बाकी नहीं है। अगला पाठ जारी रखें या अभ्यास परिदृश्य आज़माएँ।",
      ),
    );
  } else {
    paragraphs.push(
      b(
        `You have ${due.length} revision ${due.length === 1 ? "question" : "questions"} due now.`,
        `अभी ${due.length} दोहराव प्रश्न बाकी हैं।`,
      ),
    );
    for (const row of weak) paragraphs.push(row.detail);
    paragraphs.push(
      b(
        "Open Revision to answer the due questions. The tutor only suggests what to study; it does not change your XP or progress.",
        "बाकी प्रश्नों के उत्तर देने के लिए दोहराव खोलें। ट्यूटर केवल सुझाव देता है; यह आपका XP या प्रगति नहीं बदलता।",
      ),
    );
  }
  if (!query.trim()) paragraphs.unshift(b("Here is what your progress suggests.", "आपकी प्रगति के आधार पर सुझाव यह है।"));

  return {
    kind: "revision",
    emergency: false,
    triageLevel: 0,
    title: b("Your revision plan", "आपकी दोहराव योजना"),
    paragraphs,
    terms: [],
    lessons,
    followUps: followUpsFor("revision"),
  };
}

/**
 * Emergency wording in the tutor.
 *
 * A learning question about an emergency topic ("what is a heart attack",
 * "I am learning about stroke warning signs") still gets the lesson answer,
 * plus a call panel shown by the tutor screen. A possible emergency happening
 * now stops the lesson answer entirely. The checks are deliberately
 * conservative: when the wording could describe someone in danger now, the
 * tutor takes the emergency-only path rather than guessing.
 */
const EXPLICIT_RESCUE =
  /\b(help me|please help|call an ambulance|send an ambulance|need an ambulance|call (?:the )?doctor|right now|currently|at this moment|at the moment|emergency now|bachao|madad karo|jaldi madad)\b|\u092c\u091a\u093e\u0913|\u092e\u0926\u0926 \u0915\u0930\u094b|\u0924\u0941\u0930\u0902\u0924|\u0905\u092d\u0940/i;

const ACUTE_PHRASE =
  /\b(having|has|is having|are having|suffering from) (?:a |an )?(heart attack|stroke|seizure|asthma attack|anaphylaxis|allergic reaction)|\b(is|are|became|went|feels?) (unconscious|unresponsive|collapsed)|\b(has|have|had) collapsed|\b(not breathing|stopped breathing|no pulse|can'?t breathe|cannot breathe|bleeding heavily|in convulsions|overdosed|poisoned|choking now)\b/i;

const PERSONAL_CLAUSE =
  /\b(i|i'm|im|i've|i am|we|we're|we've|me|my|mine|he|she|they|him|her|them|someone|somebody|mujhe|mera|meri|mere|hum|hamara|hamari)\b[^.!?\u0964]{0,64}\b(pain|painful|hurts?|hurting|bleeding|bleed|attack|stroke|seizure|fits?|unconscious|unresponsive|collapsed?|fainted|fainting|choking|overdose|poisoned|burns?|burning|can'?t breathe|cannot breathe|not breathing|stopped breathing|short of breath|breathless|vomiting|swollen|swelling|dizzy|dizziness|numb|numbness|weakness)\b/i;

const HINDI_ACUTE =
  /(\u092e\u0941\u091d\u0947|\u092e\u0947\u0930\u093e|\u092e\u0947\u0930\u0940|\u092e\u0947\u0930\u0947|\u0939\u092e\u0947\u0902|\u0939\u092e\u093e\u0930\u093e|\u0939\u092e\u093e\u0930\u0940)[^\u0964.!?]{0,48}(\u0926\u0930\u094d\u0926|\u0916\u0942\u0928|\u0916\u093c\u0942\u0928|\u0938\u093e\u0902\u0938|\u0938\u093e\u0901\u0938|\u092c\u0947\u0939\u094b\u0936|\u0926\u094c\u0930\u093e|\u0905\u091f\u0948\u0915|\u0906\u0918\u093e\u0924|\u092e\u093f\u0930\u0917\u0940|\u091c\u0932\u0928|\u0909\u0932\u094d\u091f\u0940|\u091c\u093c\u0939\u0930|\u091c\u0939\u0930|\u091a\u094b\u091f|\u092b\u094d\u0930\u0948\u0915\u094d\u091a\u0930|\u0938\u0942\u091c\u0928|\u092c\u0941\u0916\u093e\u0930|\u0927\u0921\u093c\u0915\u0928|\u0926\u094c\u0921\u093c\u0928)|\u092c\u0947\u0939\u094b\u0936|\u0938\u093e\u0902\u0938 \u0928\u0939\u0940\u0902|\u0916\u0942\u0928 \u092c\u0939|\u0926\u093f\u0932 \u0915\u093e \u0926\u094c\u0930\u093e \u092a\u0921\u093c|\u0939\u093e\u0930\u094d\u091f \u0905\u091f\u0948\u0915 \u0939\u094b \u0930\u0939\u093e/i;

/** First-person study framing ("I am learning about a heart attack"). */
const LEARNING_SELF =
  /^(?:i (?:am|'m) (?:just )?(?:learning|studying|reading|revising)|i want to (?:learn|study|know|understand)|i'd like to (?:learn|study|know|understand)|i would like to (?:learn|study|know|understand))\b/i;

const PERSONAL_POSSESSIVE = /\b(my|our|mera|meri|mere|hamara|hamari)\b|\u092e\u0947\u0930\u093e|\u092e\u0947\u0930\u0940|\u092e\u0947\u0930\u0947|\u0939\u092e\u093e\u0930\u093e|\u0939\u092e\u093e\u0930\u0940/i;

function isAcuteEmergency(query: string): boolean {
  if (EXPLICIT_RESCUE.test(query) || ACUTE_PHRASE.test(query)) return true;
  if (HINDI_ACUTE.test(query)) return true;
  if (!PERSONAL_CLAUSE.test(query)) return false;
  // "I am learning about a heart attack" is a lesson question, not a report
  // that someone is unwell. Any mention of a person's own symptom (my father,
  // my chest...) keeps the emergency-only path.
  if (LEARNING_SELF.test(query) && !PERSONAL_POSSESSIVE.test(query)) return false;
  return true;
}

function emergencyAnswer(level: number): AcademyTutorAnswer {
  return {
    kind: "emergency",
    emergency: true,
    triageLevel: level,
    title: b("This needs emergency help, not a lesson", "इसके लिए आपातकालीन मदद चाहिए, पाठ नहीं"),
    paragraphs: [
      b(
        "The Academy tutor is only for learning. It cannot assess an emergency or give urgent first-aid instructions.",
        "अकादमी ट्यूटर केवल सीखने के लिए है। यह आपातकालीन स्थिति का मूल्यांकन या तत्काल प्राथमिक चिकित्सा निर्देश नहीं दे सकता।",
      ),
      b(
        "If someone may be in danger now, call your local emergency number and follow the operator. In India, call 112. Use Emergency Mode for the SOS screen and your saved contacts.",
        "अगर किसी को अभी खतरा हो सकता है, तो अपने स्थानीय आपातकालीन नंबर पर कॉल करें और ऑपरेटर के निर्देश मानें। भारत में 112 पर कॉल करें। SOS स्क्रीन और सहेजे गए संपर्कों के लिए आपातकालीन मोड खोलें।",
      ),
    ],
    terms: [],
    lessons: [],
    followUps: [],
  };
}

const EMERGENCY_NOTICE_PARAGRAPH = b(
  "This topic can be a medical emergency. This is educational information only. If someone has these signs now, call your local emergency number (in India, 112) and follow the operator — do not wait for a lesson.",
  "यह विषय आपातकालीन स्थिति हो सकता है। यह केवल शैक्षिक जानकारी है। अगर किसी में अभी ये संकेत हैं, तो अपने स्थानीय आपातकालीन नंबर (भारत में 112) पर कॉल करें और ऑपरेटर के निर्देश मानें — पाठ का इंतज़ार न करें।",
);

export function answerAcademyTutor(
  query: string,
  options: AcademyTutorOptions = {},
): AcademyTutorAnswer {
  const trimmed = query.trim();
  const now = options.now ?? new Date();
  const contextLesson = academyLessonById(options.lessonId);
  let emergencyNotice = false;

  if (trimmed) {
    const triage = classifyEmergency(trimmed);
    const search = searchAcademy(trimmed, 1);
    const level = Math.max(triage.level, search.triageLevel);
    if (level >= 2) {
      // A possible emergency reported as happening now stops the lesson answer.
      // A learning question about an emergency topic ("what is a heart attack")
      // still gets the lesson, plus a call panel shown by the tutor screen.
      if (isAcuteEmergency(trimmed)) return emergencyAnswer(level);
      emergencyNotice = true;
    }
  }

  if (trimmed && REVISION_INTENT.test(trimmed)) {
    return revisionAnswer(trimmed, options.profile, now);
  }

  if (!trimmed && !contextLesson) {
    return {
      kind: "help",
      emergency: false,
      triageLevel: 0,
      title: b("Academy learning tutor", "अकादमी शिक्षण ट्यूटर"),
      paragraphs: [
        b(
          "Ask about a topic in your lessons, a medical word, or what to revise. I explain from the written Academy lessons and dictionary on this device.",
          "अपने पाठों के किसी विषय, चिकित्सा शब्द या दोहराने योग्य बात के बारे में पूछें। मैं इसी डिवाइस पर लिखे अकादमी पाठों और शब्दकोश से समझाता हूँ।",
        ),
        b(
          "This is a learning tool, not a diagnosis or prescription service, and it is separate from the emergency assistant. For an emergency in progress, call your local emergency number.",
          "यह सीखने का साधन है, निदान या दवा की सलाह का नहीं, और आपातकालीन सहायक से अलग है। चल रही आपातकालीन स्थिति में अपने स्थानीय आपातकालीन नंबर पर कॉल करें।",
        ),
      ],
      terms: [],
      lessons: [],
      followUps: followUpsFor("help"),
    };
  }

  const term = trimmed ? findGlossaryTerm(trimmed) : undefined;
  const search = trimmed ? searchAcademy(trimmed, 4) : { query: "", hits: [], emergency: false, triageLevel: 0, categories: [] };
  const wantsContext = Boolean(contextLesson) && (!trimmed || EXPLAIN_CONTEXT.test(trimmed));
  const hits = search.hits.map((hit) => hit.lesson);
  const primary =
    (wantsContext && contextLesson) ||
    hits[0] ||
    (contextLesson && trimmed.length < 3 ? contextLesson : undefined);

  const lessons: AcademyTutorLessonRef[] = [];
  if (primary) lessons.push(lessonRef(primary, b("Best match", "सबसे अच्छा मेल")));
  for (const lesson of hits) {
    if (lessons.some((ref) => ref.lessonId === lesson.id)) continue;
    lessons.push(lessonRef(lesson, b("Related lesson", "संबंधित पाठ")));
    if (lessons.length >= 3) break;
  }

  const paragraphs: Bi[] = [];
  if (emergencyNotice) paragraphs.push(EMERGENCY_NOTICE_PARAGRAPH);
  if (term) {
    paragraphs.push(
      b(
        `${term.term.en}: ${term.meaning.en}`,
        `${term.term.hi}: ${term.meaning.hi}`,
      ),
    );
  }

  if (primary) {
    const explainInFull = !term || wantsContext || primary.emergencyTopic;
    if (!term || explainInFull) {
      paragraphs.push(
        b(
          `${primary.title.en}: ${primary.summary.en}`,
          `${primary.title.hi}: ${primary.summary.hi}`,
        ),
      );
    }
    if (wantsContext || primary.emergencyTopic || term) {
      paragraphs.push(primary.whyItMatters);
    }
    if (wantsContext && primary.plain.length > 0) {
      paragraphs.push(primary.plain[0]);
      for (const point of primary.takeaways.slice(0, 2)) paragraphs.push(point);
    } else if (!wantsContext && primary.takeaways.length > 0) {
      paragraphs.push(primary.takeaways[0]);
    }
    paragraphs.push(
      b(
        "This is an educational summary from the lesson text, not personal medical advice. Open the lesson for the full explanation, warnings and sources.",
        "यह पाठ के पाठ्य से शैक्षिक सारांश है, व्यक्तिगत चिकित्सा सलाह नहीं। पूरी व्याख्या, चेतावनियाँ और स्रोत पाठ में देखें।",
      ),
    );
  }

  if (!term && !primary) {
    if (emergencyNotice) return emergencyAnswer(2);
    return {
      kind: "not-found",
      emergency: false,
      triageLevel: 0,
      title: b("I could not find a lesson for that", "इसके लिए पाठ नहीं मिला"),
      paragraphs: [
        b(
          "I only explain from the Academy lessons and dictionary. I could not match that question, and I will not invent an answer.",
          "मैं केवल अकादमी पाठों और शब्दकोश से समझाता हूँ। यह प्रश्न किसी पाठ से मेल नहीं खाया, और मैं कोई उत्तर नहीं गढ़ूँगा।",
        ),
        b(
          "Try a topic name such as heart attack, asthma, bleeding, diabetes, stroke or first aid, or browse the learning path.",
          "हृदयाघात, दमा, रक्तस्राव, मधुमेह, स्ट्रोक या प्राथमिक चिकित्सा जैसा विषय लिखें, या सीखने का पथ देखें।",
        ),
      ],
      terms: [],
      lessons: [],
      followUps: FOLLOW_UPS.slice(0, 3),
    };
  }

  const kind: AcademyTutorKind = primary ? "lesson" : "glossary";
  return {
    kind,
    emergency: false,
    emergencyNotice: emergencyNotice || undefined,
    triageLevel: 0,
    title: primary
      ? b("From your Academy lessons", "आपके अकादमी पाठों से")
      : b("From the medical dictionary", "चिकित्सा शब्दकोश से"),
    paragraphs,
    terms: primary ? primary.terms.slice(0, 4) : term ? [{ term: term.term, meaning: term.meaning }] : [],
    lessons,
    followUps: followUpsFor(kind),
  };
}

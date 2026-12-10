import {
  ACADEMY_LESSONS,
  ACADEMY_MODULES,
  academyLessonById,
  lessonsForLevel,
  type Lesson,
} from "@/data/academy";
import { classifyEmergency } from "@/lib/triage";

/**
 * Academy search, progress and recommendations.
 *
 * Search is local and phrase-backed: no network, no model. It understands the
 * everyday and Hinglish wording the curriculum tags carry ("dil ka daura",
 * "sugar ki bimari", "lakwa"). It never hides an emergency behind a lesson:
 * `classifyEmergency()` is the safety floor and the caller is expected to show
 * emergency guidance first.
 *
 * Progress records only what the learner needs. No answers, no patient details,
 * no free text is stored, locally or on the server.
 */

export type AcademyLang = "en" | "hi";

export const ACADEMY_PROGRESS_KEY = "lifeline:academy:v1";

export interface AcademyRecord {
  lessonId: string;
  viewedAt: string;
  completedAt: string | null;
  /** Best number of automatically graded questions answered correctly. */
  bestCorrect: number;
  totalQuestions: number;
  quizAttempts: number;
  bookmarked: boolean;
  /** Last quiz question the learner was on, for resume. */
  lastQuestionIndex: number;
}

export type AcademyProgressMap = Record<string, AcademyRecord>;

export function emptyRecord(lessonId: string, now = new Date().toISOString()): AcademyRecord {
  return {
    lessonId,
    viewedAt: now,
    completedAt: null,
    bestCorrect: 0,
    totalQuestions: 0,
    quizAttempts: 0,
    bookmarked: false,
    lastQuestionIndex: 0,
  };
}

/** Questions that can be marked automatically. Short answers are self-checked. */
export function autoGradedQuestions(lesson: Lesson) {
  return lesson.quiz.filter((question) => question.kind !== "short-answer" && typeof question.answer === "number");
}

export function quizTotals(lesson: Lesson) {
  const graded = autoGradedQuestions(lesson);
  return { autoGraded: graded.length, total: lesson.quiz.length };
}

export function scoreQuiz(lesson: Lesson, answers: Record<string, number | null>) {
  let correct = 0;
  const graded = autoGradedQuestions(lesson);
  for (const question of graded) {
    if (answers[question.id] === question.answer) correct += 1;
  }
  return { correct, total: graded.length };
}

export function isLessonCompleted(record: AcademyRecord | undefined): boolean {
  return Boolean(record?.completedAt);
}

/** Strictly increasing view stamp, so two views in the same millisecond keep their order. */
function nextViewedAt(progress: AcademyProgressMap): string {
  const latest = Object.values(progress).reduce(
    (newest, record) => (record.viewedAt > newest ? record.viewedAt : newest),
    "",
  );
  const now = new Date().toISOString();
  if (!latest || now > latest) return now;
  return new Date(new Date(latest).getTime() + 1).toISOString();
}

/** Best-of: a later poor quiz never removes a completion. */
export function applyQuiz(
  progress: AcademyProgressMap,
  lesson: Lesson,
  correct: number,
  total: number,
  lastQuestionIndex = 0,
): AcademyProgressMap {
  const previous = progress[lesson.id] ?? emptyRecord(lesson.id);
  const bestCorrect = Math.max(previous.bestCorrect, correct);
  const totalQuestions = Math.max(previous.totalQuestions, total);
  const passed = total > 0 && correct >= Math.ceil(total * 0.75);
  const completedAt = previous.completedAt ?? (passed ? new Date().toISOString() : null);
  return {
    ...progress,
    [lesson.id]: {
      ...previous,
      bestCorrect,
      totalQuestions,
      quizAttempts: previous.quizAttempts + 1,
      completedAt,
      lastQuestionIndex,
      viewedAt: nextViewedAt(progress),
    },
  };
}

export function applyView(progress: AcademyProgressMap, lessonId: string): AcademyProgressMap {
  const previous = progress[lessonId] ?? emptyRecord(lessonId);
  return {
    ...progress,
    [lessonId]: { ...previous, viewedAt: nextViewedAt(progress) },
  };
}

export function applyBookmark(
  progress: AcademyProgressMap,
  lessonId: string,
  bookmarked: boolean,
): AcademyProgressMap {
  const previous = progress[lessonId] ?? emptyRecord(lessonId);
  return { ...progress, [lessonId]: { ...previous, bookmarked } };
}

export function readLocalAcademyProgress(): AcademyProgressMap {
  if (typeof localStorage === "undefined") return {};
  try {
    const raw = localStorage.getItem(ACADEMY_PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    const out: AcademyProgressMap = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!value || typeof value !== "object") continue;
      const row = value as Partial<AcademyRecord>;
      if (!row.lessonId) continue;
      out[key] = { ...emptyRecord(row.lessonId), ...row } as AcademyRecord;
    }
    return out;
  } catch {
    return {};
  }
}

export function writeLocalAcademyProgress(progress: AcademyProgressMap) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(ACADEMY_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    /* Storage may be blocked; the open tab still works. */
  }
}

export interface AcademyOverall {
  lessons: number;
  completed: number;
  bookmarked: number;
  inProgress: number;
  questionsAnswered: number;
  correct: number;
  percent: number;
}

export function overallAcademyProgress(progress: AcademyProgressMap): AcademyOverall {
  let completed = 0;
  let bookmarked = 0;
  let inProgress = 0;
  let questionsAnswered = 0;
  let correct = 0;
  for (const lesson of ACADEMY_LESSONS) {
    const record = progress[lesson.id];
    if (record?.completedAt) completed += 1;
    else if (record) inProgress += 1;
    if (record?.bookmarked) bookmarked += 1;
    if (record) {
      questionsAnswered += record.totalQuestions;
      correct += record.bestCorrect;
    }
  }
  return {
    lessons: ACADEMY_LESSONS.length,
    completed,
    bookmarked,
    inProgress,
    questionsAnswered,
    correct,
    percent: ACADEMY_LESSONS.length ? Math.round((completed / ACADEMY_LESSONS.length) * 100) : 0,
  };
}

export interface AcademyLevelProgress {
  level: number;
  total: number;
  publishedLessons: number;
  completed: number;
  percent: number;
}

export function academyLevelProgress(level: number, progress: AcademyProgressMap): AcademyLevelProgress {
  const modules = ACADEMY_MODULES.filter((module) => module.level === level);
  const lessons = lessonsForLevel(level);
  const completed = lessons.filter((lesson) => isLessonCompleted(progress[lesson.id])).length;
  return {
    level,
    total: modules.length,
    publishedLessons: lessons.length,
    completed,
    percent: lessons.length ? Math.round((completed / lessons.length) * 100) : 0,
  };
}

export function recentlyViewedLessons(progress: AcademyProgressMap, limit = 4): Lesson[] {
  return Object.values(progress)
    .filter((record) => record.viewedAt)
    .sort((a, b) => b.viewedAt.localeCompare(a.viewedAt))
    .map((record) => academyLessonById(record.lessonId))
    .filter((lesson): lesson is Lesson => Boolean(lesson))
    .slice(0, limit);
}

export function bookmarkedLessons(progress: AcademyProgressMap): Lesson[] {
  return ACADEMY_LESSONS.filter((lesson) => progress[lesson.id]?.bookmarked);
}

/** Resume where the learner left off, then the next unfinished lesson. */
export function recommendedLesson(progress: AcademyProgressMap): Lesson {
  const inProgress = Object.values(progress)
    .filter((record) => !record.completedAt)
    .sort((a, b) => b.viewedAt.localeCompare(a.viewedAt))[0];
  if (inProgress) {
    const lesson = academyLessonById(inProgress.lessonId);
    if (lesson) return lesson;
  }
  const next = ACADEMY_LESSONS.find((lesson) => !isLessonCompleted(progress[lesson.id]));
  return next ?? ACADEMY_LESSONS[0];
}

export interface AcademySearchHit {
  lesson: Lesson;
  score: number;
  /** Why it matched, shown beside the result so the match is not a black box. */
  reason: "title" | "topic" | "term" | "summary" | "body";
  snippet: string;
}

export interface AcademySearchResult {
  query: string;
  hits: AcademySearchHit[];
  /** True when the wording suggests an emergency in progress. */
  emergency: boolean;
  triageLevel: number;
  /** Emergency categories from the shared triage layer, for guidance links. */
  categories: string[];
}

const normalise = (text: string) =>
  text
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, " ")
    .trim();

const words = (text: string) => normalise(text).split(/[^a-z0-9\u0900-\u097f']+/).filter((word) => word.length > 2);

/**
 * Filler that carries no topic. Without this, "what should I know about X"
 * scores every lesson whose body happens to contain "should" or "about".
 */
const STOPWORDS = new Set([
  "the", "and", "for", "with", "what", "when", "where", "which", "who", "why",
  "how", "should", "would", "could", "can", "cannot", "does", "did", "are",
  "was", "were", "you", "your", "yours", "about", "from", "that", "this",
  "there", "their", "them", "then", "than", "have", "has", "had", "not",
  "but", "all", "any", "some", "more", "most", "know", "tell", "please",
  "want", "need", "help", "about", "into", "over", "under", "also", "just",
  "ka", "ki", "ke", "ko", "hai", "hain", "kya", "mein", "me", "se", "aur",
  "par", "tha", "thi", "hota", "hoti", "koi", "kuch", "kar", "karna", "liye",
]);

/** Everyday spellings that the curriculum tags do not already carry. */
const SEARCH_ALIASES: Array<{ phrases: string[]; tags: string[] }> = [
  { phrases: ["dil ka daura", "dil ka attack", "heart attack"], tags: ["heart attack", "chest pain"] },
  { phrases: ["sugar ki bimari", "sugar bimari", "मधुमेह"], tags: ["diabetes", "sugar"] },
  { phrases: ["lakwa", "लकवा"], tags: ["stroke"] },
  { phrases: ["sans phoolna", "saans phoolna", "साँस फूलना"], tags: ["breathing", "asthma"] },
  { phrases: ["bp high", "high bp", "हाई बीपी"], tags: ["blood pressure", "hypertension"] },
  { phrases: ["bukhar", "बुखार"], tags: ["fever"] },
  { phrases: ["mirgi", "मिर्गी"], tags: ["seizure", "epilepsy"] },
  { phrases: ["zeher", "ज़हर", "जहर"], tags: ["poisoning"] },
  { phrases: ["sir dard", "सिरदर्द"], tags: ["headache", "stroke"] },
  { phrases: ["pet dard", "पेट दर्द"], tags: ["abdominal pain", "dengue"] },
  { phrases: ["khoon", "खून"], tags: ["bleeding"] },
  { phrases: ["jalan", "जलन"], tags: ["burn"] },
  { phrases: ["dama", "दमा"], tags: ["asthma"] },
  { phrases: ["chakkar", "चक्कर"], tags: ["dizziness"] },
];

function expandQuery(query: string): string[] {
  const normal = normalise(query);
  const expanded = new Set<string>([normal]);
  for (const alias of SEARCH_ALIASES) {
    if (alias.phrases.some((phrase) => normal.includes(phrase))) {
      for (const tag of alias.tags) expanded.add(tag);
    }
  }
  return [...expanded];
}

function lessonHaystack(lesson: Lesson) {
  return {
    title: normalise(`${lesson.title.en} ${lesson.title.hi}`),
    tags: normalise(lesson.tags.join(" ")),
    summary: normalise(`${lesson.summary.en} ${lesson.summary.hi}`),
    terms: normalise(lesson.terms.map((term) => `${term.term.en} ${term.term.hi} ${term.meaning.en} ${term.meaning.hi}`).join(" ")),
    body: normalise(
      [
        lesson.definition.en,
        lesson.definition.hi,
        lesson.whyItMatters.en,
        lesson.whyItMatters.hi,
        ...lesson.symptoms.common.map((s) => `${s.en} ${s.hi}`),
        ...lesson.symptoms.serious.map((s) => `${s.en} ${s.hi}`),
        ...lesson.symptoms.emergency.map((s) => `${s.en} ${s.hi}`),
        ...lesson.takeaways.map((s) => `${s.en} ${s.hi}`),
      ].join(" "),
    ),
  };
}

function scoreLesson(lesson: Lesson, phrases: string[]): AcademySearchHit | null {
  const haystack = lessonHaystack(lesson);
  let score = 0;
  let reason: AcademySearchHit["reason"] = "body";
  let snippet = lesson.summary.en;

  for (const phrase of phrases) {
    if (!phrase) continue;
    if (haystack.tags.includes(phrase)) {
      score += 12;
      reason = "topic";
      snippet = lesson.summary.en;
    } else if (haystack.title.includes(phrase)) {
      score += 10;
      reason = "title";
      snippet = lesson.summary.en;
    } else if (haystack.terms.includes(phrase)) {
      score += 7;
      reason = "term";
      snippet = lesson.terms.find((term) => normalise(`${term.term.en} ${term.term.hi}`).includes(phrase))?.meaning.en ?? snippet;
    } else if (haystack.summary.includes(phrase)) {
      score += 5;
      reason = "summary";
      snippet = lesson.summary.en;
    } else if (haystack.body.includes(phrase)) {
      score += 2;
      reason = "body";
      snippet = lesson.summary.en;
    } else {
      let tokenHits = 0;
      for (const word of words(phrase)) {
        if (word.length < 3 || STOPWORDS.has(word)) continue;
        if (haystack.title.includes(word)) tokenHits += 3;
        else if (haystack.tags.includes(word)) tokenHits += 2;
        else if (haystack.summary.includes(word) || haystack.terms.includes(word)) tokenHits += 1;
      }
      if (tokenHits > 0) {
        score += tokenHits;
        reason = tokenHits >= 3 ? "title" : "body";
      }
    }
  }

  if (score === 0) return null;
  if (lesson.emergencyTopic) score += 1;
  return { lesson, score, reason, snippet };
}

export function searchAcademy(query: string, limit = 8): AcademySearchResult {
  const trimmed = query.trim();
  if (!trimmed) {
    return { query: trimmed, hits: [], emergency: false, triageLevel: 0, categories: [] };
  }
  const phrases = expandQuery(trimmed);
  const scored = ACADEMY_LESSONS.map((lesson) => scoreLesson(lesson, phrases))
    .filter((hit): hit is AcademySearchHit => Boolean(hit))
    .sort((a, b) => b.score - a.score || a.lesson.title.en.localeCompare(b.lesson.title.en));
  // A single word can appear in a dozen lesson bodies. When one lesson clearly
  // matches the wording, keep only the results near that best score so the list
  // is the answer rather than every page that mentions the word.
  const best = scored[0]?.score ?? 0;
  const floor = best >= 8 ? Math.max(3, Math.ceil(best * 0.25)) : 0;
  const hits = scored.filter((hit) => hit.score >= floor).slice(0, limit);

  const triage = classifyEmergency(trimmed);
  return {
    query: trimmed,
    hits,
    emergency: triage.level >= 3,
    triageLevel: triage.level,
    categories: triage.categories,
  };
}

/** Suggested lessons for the assistant, ranked by the same search. */
export function academyLessonsForQuery(query: string, limit = 3): Lesson[] {
  return searchAcademy(query, limit).hits.map((hit) => hit.lesson);
}

export const ACADEMY_BILINGUAL_NOTE =
  "Every lesson is written in English and Hindi. The wording is ours; the links are the sources.";

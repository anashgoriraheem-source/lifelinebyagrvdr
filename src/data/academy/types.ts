/**
 * Medical Literacy Academy content model.
 *
 * Every lesson carries the same fourteen parts, in both languages, so the
 * reader always finds the same shape and a missing translation fails the build
 * rather than silently rendering English in Hindi mode.
 *
 * Nothing here is presented as clinically reviewed. `ACADEMY_REVIEW` says so,
 * and the UI repeats it on every lesson.
 */

export interface Bi {
  en: string;
  hi: string;
}

/** One teaching point, in both languages. */
export const b = (en: string, hi: string): Bi => ({ en, hi });

export type AcademyLevelId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface AcademyLevel {
  id: AcademyLevelId;
  title: Bi;
  subtitle: Bi;
  description: Bi;
  /** One line naming who the level is for. */
  audience: Bi;
}

export interface AcademyModule {
  id: string;
  level: AcademyLevelId;
  /** Display number within the whole curriculum (1–29). */
  number: number;
  title: Bi;
  description: Bi;
  /** The syllabus this module is being written against. */
  topics: Bi[];
}

/**
 * Assessment formats. The first four shipped with the original academy; the
 * rest are the Academy 2.0 formats. Every format is graded by
 * `src/lib/academyAssessment.ts`, in the browser and on the server.
 */
export type QuizKind =
  | "multiple-choice"
  | "true-false"
  | "scenario"
  | "short-answer"
  | "multiple-answer"
  | "match"
  | "image"
  | "sequence"
  | "fill-in-term"
  | "rapid-check";

export interface QuizPair {
  left: Bi;
  right: Bi;
}

export interface QuizQuestion {
  id: string;
  kind: QuizKind;
  prompt: Bi;
  /** Present for multiple-choice, true-false, scenario, image and rapid checks. */
  options?: Bi[];
  /** Index into `options` that is correct. */
  answer?: number;
  /** Every index into `options` that is correct, for multiple-answer questions. */
  answers?: number[];
  /** Correct pairs for match questions. The right-hand side is shuffled at runtime. */
  pairs?: QuizPair[];
  /** Items in their correct order, for sequence questions. */
  items?: Bi[];
  /** Accepted spellings for fill-in-the-term questions (English and Hinglish). */
  accepted?: string[];
  /** Identifier of an inline SVG illustration shown above an image question. */
  imageId?: string;
  /** Present for short-answer questions; the reader compares their own words. */
  modelAnswer?: Bi;
  explanation: Bi;
  /** Per-option explanation, index-aligned with `options`, so a wrong choice teaches. */
  whyWrong?: Bi[];
  /** 1–5, used to balance revision sessions. Defaults to 2. */
  difficulty?: 1 | 2 | 3 | 4 | 5;
}

/** A submitted answer. Shape depends on the question kind. */
export type QuizAnswer = number | number[] | string | null;

export interface LessonTerm {
  term: Bi;
  meaning: Bi;
}

export interface LessonScenario {
  title: Bi;
  body: Bi;
  takeaway: Bi;
}

export interface LessonSymptoms {
  common: Bi[];
  lessCommon: Bi[];
  serious: Bi[];
  emergency: Bi[];
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: Bi;
  /** One-sentence plain-language description, also used by search. */
  summary: Bi;
  /** What the reader should be able to do afterwards. */
  objectives: Bi[];
  whyItMatters: Bi;
  /** Part 2: the idea in everyday language, before any medical term. */
  plain: Bi[];
  /** Part 3: definition, relevant anatomy/physiology, causes, types. */
  definition: Bi;
  anatomy: Bi;
  causes: Bi[];
  types?: Bi[];
  symptoms: LessonSymptoms;
  /** Part 5: how clinicians investigate. Never a self-diagnosis recipe. */
  diagnosis: Bi[];
  /** Part 6: categories of professional care, never a prescription. */
  treatment: Bi[];
  prevention: Bi[];
  /** Part 8: safe, ordinary actions. */
  doNow: Bi[];
  /** Part 9: common mistakes and dangerous misconceptions. */
  avoid: Bi[];
  scenario: LessonScenario;
  /** Optional "did you know" facts. Never used to pad a thin lesson. */
  facts?: Bi[];
  /** Part 11: terminology, explained simply in both languages. */
  terms: LessonTerm[];
  /** Part 12. */
  takeaways: Bi[];
  /** Part 13: mixed assessment with an explanation for every answer. */
  quiz: QuizQuestion[];
  /** Ids into HEALTH_SOURCES. */
  sourceIds: string[];
  /** Search terms, including Hinglish and everyday wording. */
  tags: string[];
  /** True when the topic is an emergency a reader may be living through. */
  emergencyTopic?: boolean;
  readingMinutes: number;
}

export interface AcademyReview {
  status: "awaiting-clinical-review";
  reviewedOn: null;
  version: string;
}

export const ACADEMY_REVIEW: AcademyReview = {
  status: "awaiting-clinical-review",
  reviewedOn: null,
  version: "2026.12.1",
};

export const ACADEMY_SOURCE_NOTE =
  "Lessons are written in Lifeline's own words from the linked public sources. No source text is reproduced. No lesson has been signed off by a clinician.";

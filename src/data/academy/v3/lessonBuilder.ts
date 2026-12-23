import { b, type Bi, type Lesson, type QuizQuestion } from "../types";

/**
 * Compact builder for the Academy 3.0 lessons.
 *
 * The published `Lesson` shape is unchanged (fourteen parts, bilingual,
 * graded server-side by `academyAssessment`). This builder only removes the
 * repetition of writing out `{ en, hi }` objects and question boilerplate;
 * every string below is still written per-lesson, in both languages, in the
 * lesson files that use it. Nothing here generates content.
 */

export type Pair = [string, string];
export const P = (en: string, hi: string): Bi => b(en, hi);
export const PP = (pairs: Pair[]): Bi[] => pairs.map(([en, hi]) => b(en, hi));

export interface QuizSpec {
  kind: QuizQuestion["kind"];
  prompt: Pair;
  options?: Pair[];
  answer?: number;
  answers?: number[];
  pairs?: Array<{ left: Pair; right: Pair }>;
  items?: Pair[];
  accepted?: string[];
  modelAnswer?: Pair;
  explanation: Pair;
  whyWrong?: Pair[];
  difficulty?: QuizQuestion["difficulty"];
}

function toQuestion(spec: QuizSpec, index: number): QuizQuestion {
  const q: QuizQuestion = {
    id: `q${index + 1}`,
    kind: spec.kind,
    prompt: b(spec.prompt[0], spec.prompt[1]),
    explanation: b(spec.explanation[0], spec.explanation[1]),
    difficulty: spec.difficulty ?? 2,
  };
  if (spec.options) q.options = PP(spec.options);
  if (typeof spec.answer === "number") q.answer = spec.answer;
  if (spec.answers) q.answers = [...spec.answers];
  if (spec.pairs)
    q.pairs = spec.pairs.map((pair) => ({ left: b(pair.left[0], pair.left[1]), right: b(pair.right[0], pair.right[1]) }));
  if (spec.items) q.items = PP(spec.items);
  if (spec.accepted) q.accepted = [...spec.accepted];
  if (spec.modelAnswer) q.modelAnswer = b(spec.modelAnswer[0], spec.modelAnswer[1]);
  if (spec.whyWrong) q.whyWrong = PP(spec.whyWrong);
  return q;
}

export interface LessonSpec {
  id: string;
  moduleId: string;
  title: Pair;
  summary: Pair;
  objectives: Pair[];
  whyItMatters: Pair;
  plain: Pair[];
  definition: Pair;
  anatomy: Pair;
  causes: Pair[];
  symptoms: Lesson["symptoms"] extends never ? never : { common: Pair[]; lessCommon: Pair[]; serious: Pair[]; emergency: Pair[] };
  diagnosis: Pair[];
  treatment: Pair[];
  prevention: Pair[];
  doNow: Pair[];
  avoid: Pair[];
  scenario: { title: Pair; body: Pair; takeaway: Pair };
  terms: Array<{ term: Pair; meaning: Pair }>;
  takeaways: Pair[];
  quiz: QuizSpec[];
  sourceIds: string[];
  tags: string[];
  emergencyTopic?: boolean;
  readingMinutes?: number;
}

export function lesson(spec: LessonSpec): Lesson {
  return {
    id: spec.id,
    moduleId: spec.moduleId,
    title: b(spec.title[0], spec.title[1]),
    summary: b(spec.summary[0], spec.summary[1]),
    objectives: PP(spec.objectives),
    whyItMatters: b(spec.whyItMatters[0], spec.whyItMatters[1]),
    plain: PP(spec.plain),
    definition: b(spec.definition[0], spec.definition[1]),
    anatomy: b(spec.anatomy[0], spec.anatomy[1]),
    causes: PP(spec.causes),
    symptoms: {
      common: PP(spec.symptoms.common),
      lessCommon: PP(spec.symptoms.lessCommon),
      serious: PP(spec.symptoms.serious),
      emergency: PP(spec.symptoms.emergency),
    },
    diagnosis: PP(spec.diagnosis),
    treatment: PP(spec.treatment),
    prevention: PP(spec.prevention),
    doNow: PP(spec.doNow),
    avoid: PP(spec.avoid),
    scenario: {
      title: b(spec.scenario.title[0], spec.scenario.title[1]),
      body: b(spec.scenario.body[0], spec.scenario.body[1]),
      takeaway: b(spec.scenario.takeaway[0], spec.scenario.takeaway[1]),
    },
    terms: spec.terms.map((term) => ({
      term: b(term.term[0], term.term[1]),
      meaning: b(term.meaning[0], term.meaning[1]),
    })),
    takeaways: PP(spec.takeaways),
    quiz: spec.quiz.map(toQuestion),
    sourceIds: [...spec.sourceIds],
    tags: [...spec.tags],
    emergencyTopic: spec.emergencyTopic,
    readingMinutes: spec.readingMinutes ?? 7,
  };
}

/** Four-option multiple-choice helper with a per-option explanation. */
export function mc(
  prompt: Pair,
  options: Pair[],
  answer: number,
  explanation: Pair,
  whyWrong?: Pair[],
  difficulty: QuizSpec["difficulty"] = 2,
): QuizSpec {
  return { kind: "multiple-choice", prompt, options, answer, explanation, whyWrong, difficulty };
}

export function scenarioQ(
  prompt: Pair,
  options: Pair[],
  answer: number,
  explanation: Pair,
  whyWrong?: Pair[],
): QuizSpec {
  return { kind: "scenario", prompt, options, answer, explanation, whyWrong, difficulty: 3 };
}

export function multi(prompt: Pair, options: Pair[], answers: number[], explanation: Pair): QuizSpec {
  return { kind: "multiple-answer", prompt, options, answers, explanation, difficulty: 2 };
}

export function matchQ(
  prompt: Pair,
  pairs: Array<{ left: Pair; right: Pair }>,
  explanation: Pair,
): QuizSpec {
  return { kind: "match", prompt, pairs, explanation, difficulty: 2 };
}

export function sequenceQ(prompt: Pair, items: Pair[], explanation: Pair): QuizSpec {
  return { kind: "sequence", prompt, items, explanation, difficulty: 2 };
}

export function trueFalse(prompt: Pair, answer: number, options: Pair[], explanation: Pair): QuizSpec {
  return { kind: "true-false", prompt, options, answer, explanation, difficulty: 1 };
}

export function fill(prompt: Pair, accepted: string[], explanation: Pair): QuizSpec {
  return { kind: "fill-in-term", prompt, accepted, explanation, difficulty: 2 };
}

export function shortAnswer(prompt: Pair, modelAnswer: Pair, explanation: Pair): QuizSpec {
  return { kind: "short-answer", prompt, modelAnswer, explanation, difficulty: 3 };
}

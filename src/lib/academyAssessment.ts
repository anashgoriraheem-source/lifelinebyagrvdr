import type { Lesson, QuizAnswer, QuizKind, QuizQuestion } from "@/data/academy";

/**
 * Academy 2.0 assessment engine.
 *
 * One pure module grades every format in both the browser and the signed-in
 * server function, so a client cannot invent a different answer key. Short
 * answers are self-checked and deliberately excluded from the score: the app
 * cannot judge free text, and pretending it can would corrupt mastery.
 */

export const PASS_RATIO = 0.75;
export const MASTERY_RATIO = 0.9;

const OPTION_KINDS: QuizKind[] = [
  "multiple-choice",
  "true-false",
  "scenario",
  "image",
  "rapid-check",
];

export function isSelfChecked(question: QuizQuestion): boolean {
  return question.kind === "short-answer";
}

/** Questions that can be scored without a person reading free text. */
export function isAutoGraded(question: QuizQuestion): boolean {
  if (isSelfChecked(question)) return false;
  switch (question.kind) {
    case "multiple-answer":
      return Array.isArray(question.answers) && question.answers.length > 0;
    case "match":
      return Array.isArray(question.pairs) && question.pairs.length >= 2;
    case "sequence":
      return Array.isArray(question.items) && question.items.length >= 2;
    case "fill-in-term":
      return Array.isArray(question.accepted) && question.accepted.length > 0;
    default:
      return typeof question.answer === "number" && Boolean(question.options?.[question.answer]);
  }
}

export function autoGradedQuestions(lesson: Lesson): QuizQuestion[] {
  return lesson.quiz.filter(isAutoGraded);
}

export function normaliseTerm(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function sameSet(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const left = [...new Set(a)].sort((x, y) => x - y);
  const right = [...new Set(b)].sort((x, y) => x - y);
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

export interface QuestionGrade {
  /** null for a self-checked short answer. */
  correct: boolean | null;
  /** Option indices the learner chose (for option formats). */
  chosen: number[];
  /** Option indices that were correct. */
  correctOptions: number[];
  /** Per-pair result for match questions. */
  pairResults?: boolean[];
  /** True when every item in a sequence is in the right place. */
  sequenceCorrect?: boolean;
  /** The accepted spellings, for a fill-in explanation. */
  accepted?: string[];
}

export function gradeQuestion(question: QuizQuestion, answer: QuizAnswer | undefined): QuestionGrade {
  if (question.kind === "short-answer") {
    return { correct: null, chosen: [], correctOptions: [] };
  }

  if (question.kind === "multiple-answer") {
    const chosen = Array.isArray(answer) ? answer.filter((value): value is number => typeof value === "number") : [];
    const correctOptions = question.answers ?? [];
    return { correct: sameSet(chosen, correctOptions), chosen, correctOptions };
  }

  if (question.kind === "match") {
    const pairs = question.pairs ?? [];
    const chosen = Array.isArray(answer) ? answer : [];
    const pairResults = pairs.map((_, leftIndex) => chosen[leftIndex] === leftIndex);
    return {
      correct: pairResults.length > 0 && pairResults.every(Boolean),
      chosen,
      correctOptions: pairs.map((_, index) => index),
      pairResults,
    };
  }

  if (question.kind === "sequence") {
    const items = question.items ?? [];
    const chosen = Array.isArray(answer) ? answer : [];
    const sequenceCorrect =
      chosen.length === items.length && chosen.every((value, index) => value === index);
    return {
      correct: sequenceCorrect,
      chosen,
      correctOptions: items.map((_, index) => index),
      sequenceCorrect,
    };
  }

  if (question.kind === "fill-in-term") {
    const accepted = question.accepted ?? [];
    const text = typeof answer === "string" ? normaliseTerm(answer) : "";
    const correct = text.length > 0 && accepted.some((value) => normaliseTerm(value) === text);
    return { correct, chosen: [], correctOptions: [], accepted };
  }

  if (OPTION_KINDS.includes(question.kind)) {
    const chosen = typeof answer === "number" ? [answer] : [];
    const correctOptions = typeof question.answer === "number" ? [question.answer] : [];
    return {
      correct: typeof answer === "number" && answer === question.answer,
      chosen,
      correctOptions,
    };
  }

  return { correct: false, chosen: [], correctOptions: [] };
}

export interface QuestionResult extends QuestionGrade {
  question: QuizQuestion;
  answered: boolean;
}

export interface AssessmentResult {
  correct: number;
  total: number;
  percent: number;
  passed: boolean;
  mastered: boolean;
  results: QuestionResult[];
  /** Automatically graded questions the learner got wrong. */
  wrongQuestionIds: string[];
  /** Self-checked questions, excluded from the score. */
  selfCheckedQuestionIds: string[];
}

export function scoreAssessment(
  lesson: Lesson,
  answers: Record<string, QuizAnswer | undefined>,
): AssessmentResult {
  const results: QuestionResult[] = lesson.quiz.map((question) => {
    const answer = answers[question.id];
    const grade = gradeQuestion(question, answer);
    const answered =
      answer !== undefined &&
      answer !== null &&
      !(Array.isArray(answer) && answer.length === 0) &&
      !(typeof answer === "string" && answer.trim() === "");
    return { ...grade, question, answered };
  });
  const graded = results.filter((result) => result.correct !== null);
  const correct = graded.filter((result) => result.correct === true).length;
  const total = graded.length;
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
  return {
    correct,
    total,
    percent,
    passed: total > 0 && correct >= Math.ceil(total * PASS_RATIO),
    mastered: total > 0 && correct >= Math.ceil(total * MASTERY_RATIO),
    results,
    wrongQuestionIds: graded.filter((result) => result.correct === false).map((result) => result.question.id),
    selfCheckedQuestionIds: results.filter((result) => result.correct === null).map((result) => result.question.id),
  };
}

export function masteryPercent(correct: number, total: number): number {
  if (!Number.isFinite(correct) || !Number.isFinite(total) || total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((correct / total) * 100)));
}

export type MasteryState = "not-started" | "learning" | "practised" | "mastered";

export function masteryState(percent: number, completed: boolean): MasteryState {
  if (!completed && percent <= 0) return "not-started";
  if (percent >= MASTERY_RATIO * 100) return "mastered";
  if (percent >= PASS_RATIO * 100) return "practised";
  return "learning";
}

/** Short label for the dashboard; never a professional qualification. */
export function masteryLabel(state: MasteryState, lang: "en" | "hi"): string {
  const labels: Record<MasteryState, { en: string; hi: string }> = {
    "not-started": { en: "Not started", hi: "शुरू नहीं" },
    learning: { en: "Learning", hi: "सीख रहे हैं" },
    practised: { en: "Practised", hi: "अभ्यास किया" },
    mastered: { en: "Strong grasp", hi: "अच्छी समझ" },
  };
  return labels[state][lang];
}

/** The option text to show in feedback for a wrong choice, when one exists. */
export function whyWrongFor(question: QuizQuestion, optionIndex: number): QuizQuestion["explanation"] | undefined {
  return question.whyWrong?.[optionIndex];
}

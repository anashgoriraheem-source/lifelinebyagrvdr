import { ACADEMY_LEVELS, ACADEMY_MODULES } from "./levels";
import { CARDIO_NEURO_LESSONS } from "./lessons/cardio-neuro";
import { COMMON_CONDITION_LESSONS } from "./lessons/common-conditions";
import { FIRST_AID_LESSONS } from "./lessons/first-aid";
import { FOUNDATION_LESSONS } from "./lessons/foundations";
import { MEDICINES_MYTHS_LESSONS } from "./lessons/medicines-myths";
import { MENTAL_TESTS_LESSONS } from "./lessons/mental-tests";
import { POISONING_CHILD_LESSONS } from "./lessons/poisoning-child";
import { EXPANDED_A_LESSONS } from "./lessons/expanded-a";
import { EXPANDED_B_LESSONS } from "./lessons/expanded-b";
import { EXPANDED_C_LESSONS } from "./lessons/expanded-c";
import { PUBLIC_HEALTH_LESSONS } from "./lessons/expanded-d";
import { PRACTICAL_RESPONSE_LESSONS } from "./lessons/practical-response";
import { DISASTER_PREPAREDNESS_LESSONS } from "./lessons/disaster-preparedness";
import { ETHICS_CONSENT_LESSON } from "./lessons/advanced-literacy";
import { EXPANSION_A_LESSONS } from "./v3/lessons-a";
import { EXPANSION_B_LESSONS } from "./v3/lessons-b";
import { ACADEMY_REVIEW, ACADEMY_SOURCE_NOTE, type AcademyLevel, type AcademyModule, type Lesson } from "./types";
import { HEALTH_SOURCES } from "../health-sources";

export * from "./types";
export { ACADEMY_LEVELS, ACADEMY_MODULES };

/**
 * Academy assembly.
 *
 * The curriculum spine (seven levels, twenty-nine modules) is fixed; lessons are
 * published in batches against it. A module with no lesson is shown as "in
 * preparation" and never as an empty lesson. `academyContentIssues()` is the
 * integrity check the test suite runs, so a broken cross-reference fails a
 * test rather than a reader.
 */

const LEVEL_ORDER = new Map(ACADEMY_LEVELS.map((level) => [level.id, level.id]));
const MODULE_ORDER = new Map(ACADEMY_MODULES.map((module) => [module.id, module.number]));

const unsortedLessons: Lesson[] = [
  ...FOUNDATION_LESSONS,
  ...CARDIO_NEURO_LESSONS,
  ...COMMON_CONDITION_LESSONS,
  ...FIRST_AID_LESSONS,
  ...POISONING_CHILD_LESSONS,
  ...MENTAL_TESTS_LESSONS,
  ...MEDICINES_MYTHS_LESSONS,
  ...EXPANDED_A_LESSONS,
  ...EXPANDED_B_LESSONS,
  ...EXPANDED_C_LESSONS,
  ...PUBLIC_HEALTH_LESSONS,
  ...PRACTICAL_RESPONSE_LESSONS,
  ...DISASTER_PREPAREDNESS_LESSONS,
  ETHICS_CONSENT_LESSON,
  ...EXPANSION_A_LESSONS,
  ...EXPANSION_B_LESSONS,
];

export const ACADEMY_LESSONS: Lesson[] = [...unsortedLessons].sort((a, b) => {
  const moduleA = MODULE_ORDER.get(a.moduleId) ?? 999;
  const moduleB = MODULE_ORDER.get(b.moduleId) ?? 999;
  if (moduleA !== moduleB) return moduleA - moduleB;
  return unsortedLessons.indexOf(a) - unsortedLessons.indexOf(b);
});

export const ACADEMY_LESSON_COUNT = ACADEMY_LESSONS.length;
export const ACADEMY_LEVEL_COUNT = ACADEMY_LEVELS.length;
export const ACADEMY_MODULE_COUNT = ACADEMY_MODULES.length;
export const ACADEMY_GUIDANCE_VERSION = ACADEMY_REVIEW.version;
export const ACADEMY_SOURCE_NOTE_TEXT = ACADEMY_SOURCE_NOTE;

const lessonIndex = new Map(ACADEMY_LESSONS.map((lesson) => [lesson.id, lesson]));
const moduleIndex = new Map(ACADEMY_MODULES.map((module) => [module.id, module]));
const levelIndex = new Map(ACADEMY_LEVELS.map((level) => [level.id, level]));
const sourceIndex = new Map(HEALTH_SOURCES.map((source) => [source.id, source]));

export function academyLessonById(id: string | undefined): Lesson | undefined {
  return id ? lessonIndex.get(id) : undefined;
}

export function academyModuleById(id: string | undefined): AcademyModule | undefined {
  return id ? moduleIndex.get(id) : undefined;
}

export function academyLevelById(id: number | undefined): AcademyLevel | undefined {
  return id ? levelIndex.get(id as AcademyLevel["id"]) : undefined;
}

export function academySourceById(id: string) {
  return sourceIndex.get(id);
}

export function lessonsForModule(moduleId: string): Lesson[] {
  return ACADEMY_LESSONS.filter((lesson) => lesson.moduleId === moduleId);
}

export function lessonsForLevel(levelId: number): Lesson[] {
  const moduleIds = new Set(
    ACADEMY_MODULES.filter((module) => module.level === levelId).map((module) => module.id),
  );
  return ACADEMY_LESSONS.filter((lesson) => moduleIds.has(lesson.moduleId));
}

export function modulesForLevel(levelId: number): AcademyModule[] {
  return ACADEMY_MODULES.filter((module) => module.level === levelId).sort((a, b) => a.number - b.number);
}

export function levelForModule(moduleId: string): AcademyLevel | undefined {
  const module = moduleIndex.get(moduleId);
  return module ? academyLevelById(module.level) : undefined;
}

export function levelForLesson(lessonId: string): AcademyLevel | undefined {
  const lesson = lessonIndex.get(lessonId);
  return lesson ? levelForModule(lesson.moduleId) : undefined;
}

export type ModuleState = "published" | "in-preparation";

export interface ModuleCoverage {
  module: AcademyModule;
  level: AcademyLevel;
  lessons: Lesson[];
  state: ModuleState;
}

/** The whole syllabus, with the lessons that actually exist against it. */
export const ACADEMY_MODULE_COVERAGE: ModuleCoverage[] = ACADEMY_MODULES.map((module) => {
  const lessons = lessonsForModule(module.id);
  const level = academyLevelById(module.level);
  if (!level) throw new Error(`Academy module ${module.id} has no level`);
  return {
    module,
    level,
    lessons,
    state: lessons.length > 0 ? "published" : "in-preparation",
  };
});

export const ACADEMY_INVENTORY = {
  levels: ACADEMY_LEVEL_COUNT,
  modules: ACADEMY_MODULE_COUNT,
  modulesWithLessons: ACADEMY_MODULE_COVERAGE.filter((row) => row.state === "published").length,
  modulesInPreparation: ACADEMY_MODULE_COVERAGE.filter((row) => row.state === "in-preparation").length,
  lessons: ACADEMY_LESSON_COUNT,
  /** Every lesson is bilingual in the data model; this counts the lesson records. */
  bilingualLessons: ACADEMY_LESSON_COUNT,
  awaitingClinicalReview: ACADEMY_LESSON_COUNT,
  clinicallyReviewed: 0,
  emergencyLessons: ACADEMY_LESSONS.filter((lesson) => lesson.emergencyTopic).length,
  quizQuestions: ACADEMY_LESSONS.reduce((total, lesson) => total + lesson.quiz.length, 0),
  guidanceVersion: ACADEMY_GUIDANCE_VERSION,
} as const;

/**
 * Integrity check. Returns a list of human-readable problems; empty means the
 * content cross-references are sound. Unit tested, never shown to a reader.
 */
export function academyContentIssues(): string[] {
  const issues: string[] = [];
  const seenLessonIds = new Set<string>();
  const seenQuestionIds = new Set<string>();

  if (ACADEMY_LEVELS.length !== 7) issues.push(`expected 7 levels, found ${ACADEMY_LEVELS.length}`);
  if (ACADEMY_MODULES.length !== 29) issues.push(`expected 29 modules, found ${ACADEMY_MODULES.length}`);

  for (const level of ACADEMY_LEVELS) {
    if (!LEVEL_ORDER.has(level.id)) issues.push(`level ${level.id} is not ordered`);
  }

  const moduleNumbers = new Set<number>();
  for (const module of ACADEMY_MODULES) {
    if (moduleNumbers.has(module.number)) issues.push(`duplicate module number ${module.number}`);
    moduleNumbers.add(module.number);
    if (!academyLevelById(module.level)) issues.push(`module ${module.id} points at missing level ${module.level}`);
    if (module.topics.length < 4) issues.push(`module ${module.id} has too few syllabus topics`);
  }

  for (const lesson of ACADEMY_LESSONS) {
    if (seenLessonIds.has(lesson.id)) issues.push(`duplicate lesson id ${lesson.id}`);
    seenLessonIds.add(lesson.id);
    if (!moduleIndex.has(lesson.moduleId)) issues.push(`lesson ${lesson.id} points at missing module ${lesson.moduleId}`);
    if (!lesson.title.en.trim() || !lesson.title.hi.trim()) issues.push(`lesson ${lesson.id} has an empty title`);
    for (const [field, value] of Object.entries({
      summary: lesson.summary,
      whyItMatters: lesson.whyItMatters,
      definition: lesson.definition,
      anatomy: lesson.anatomy,
      scenarioTitle: lesson.scenario.title,
      scenarioBody: lesson.scenario.body,
      scenarioTakeaway: lesson.scenario.takeaway,
    })) {
      if (!value.en.trim() || !value.hi.trim()) issues.push(`lesson ${lesson.id} has an empty ${field} translation`);
    }
    const bilingualLists: Array<[string, typeof lesson.objectives]> = [
      ["objectives", lesson.objectives],
      ["plain", lesson.plain],
      ["causes", lesson.causes],
      ["diagnosis", lesson.diagnosis],
      ["treatment", lesson.treatment],
      ["prevention", lesson.prevention],
      ["doNow", lesson.doNow],
      ["avoid", lesson.avoid],
      ["takeaways", lesson.takeaways],
      ["symptoms.common", lesson.symptoms.common],
      ["symptoms.lessCommon", lesson.symptoms.lessCommon],
      ["symptoms.serious", lesson.symptoms.serious],
      ["symptoms.emergency", lesson.symptoms.emergency],
    ];
    for (const [name, list] of bilingualLists) {
      if (list.length === 0) issues.push(`lesson ${lesson.id} has an empty ${name} list`);
      list.forEach((item, index) => {
        if (!item.en.trim() || !item.hi.trim()) issues.push(`lesson ${lesson.id} ${name}[${index}] is missing a translation`);
      });
    }
    if (lesson.terms.length < 2) issues.push(`lesson ${lesson.id} has fewer than two terms`);
    for (const term of lesson.terms) {
      if (!term.term.hi.trim() || !term.meaning.hi.trim()) issues.push(`lesson ${lesson.id} has an untranslated term`);
    }
    if (lesson.takeaways.length < 2) issues.push(`lesson ${lesson.id} has fewer than two takeaways`);
    if (lesson.quiz.length < 3) issues.push(`lesson ${lesson.id} has fewer than three quiz questions`);
    for (const question of lesson.quiz) {
      const key = `${lesson.id}:${question.id}`;
      if (seenQuestionIds.has(key)) issues.push(`duplicate question id ${key}`);
      seenQuestionIds.add(key);
      if (!question.prompt.en.trim() || !question.prompt.hi.trim()) issues.push(`question ${key} has an empty prompt`);
      if (!question.explanation.en.trim() || !question.explanation.hi.trim()) {
        issues.push(`question ${key} has an empty explanation translation`);
      }
      if (question.kind === "short-answer") {
        if (!question.modelAnswer?.en.trim() || !question.modelAnswer?.hi.trim()) {
          issues.push(`short-answer question ${key} has no bilingual model answer`);
        }
      } else if (question.kind === "fill-in-term") {
        if (!question.accepted || question.accepted.length === 0) {
          issues.push(`fill-in-term question ${key} has no accepted spelling`);
        }
      } else if (question.kind === "match") {
        if (!question.pairs || question.pairs.length < 2) issues.push(`match question ${key} has too few pairs`);
        question.pairs?.forEach((pair, index) => {
          if (!pair.left.en.trim() || !pair.left.hi.trim() || !pair.right.en.trim() || !pair.right.hi.trim()) {
            issues.push(`match question ${key} pair ${index} is missing a translation`);
          }
        });
      } else if (question.kind === "sequence") {
        if (!question.items || question.items.length < 2) issues.push(`sequence question ${key} has too few items`);
        question.items?.forEach((item, index) => {
          if (!item.en.trim() || !item.hi.trim()) issues.push(`sequence question ${key} item ${index} is missing a translation`);
        });
      } else if (question.kind === "multiple-answer") {
        if (!question.options || question.options.length < 2) issues.push(`question ${key} has too few options`);
        if (!question.answers || question.answers.length === 0) issues.push(`question ${key} has no answer set`);
        else if (question.answers.some((index) => !question.options?.[index])) {
          issues.push(`question ${key} answer is out of range`);
        }
        question.options?.forEach((option, index) => {
          if (!option.en.trim() || !option.hi.trim()) issues.push(`question ${key} option ${index} is missing a translation`);
        });
      } else {
        if (!question.options || question.options.length < 2) issues.push(`question ${key} has too few options`);
        if (typeof question.answer !== "number") issues.push(`question ${key} has no answer index`);
        else if (!question.options?.[question.answer]) issues.push(`question ${key} answer is out of range`);
        question.options?.forEach((option, index) => {
          if (!option.en.trim() || !option.hi.trim()) issues.push(`question ${key} option ${index} is missing a translation`);
        });
      }
    }
    if (lesson.sourceIds.length === 0) issues.push(`lesson ${lesson.id} has no sources`);
    for (const sourceId of lesson.sourceIds) {
      if (!sourceIndex.has(sourceId)) issues.push(`lesson ${lesson.id} cites unknown source ${sourceId}`);
    }
    if (lesson.tags.length < 5) issues.push(`lesson ${lesson.id} has fewer than five search tags`);
    if (!Number.isFinite(lesson.readingMinutes) || lesson.readingMinutes <= 0) {
      issues.push(`lesson ${lesson.id} has an invalid reading time`);
    }
  }

  return issues;
}

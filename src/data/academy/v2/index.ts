import { ACADEMY_LESSONS, academyLessonById, type Lesson } from "../index";
import type { Bi } from "../types";
import {
  ACADEMY_CONTENT_VERSION,
  ACADEMY_SCHOLAR_TRACK,
  ACADEMY_STAGES,
  ACADEMY_WORLDS,
  type AcademyStage,
  type AcademyStageId,
  type AcademyTrack,
  type AcademyUnit,
  type AcademyWorld,
} from "./worlds";

export * from "./worlds";

/**
 * Academy 2.0 assembly.
 *
 * The world/unit spine is fixed; a lesson is "published" only when its record
 * exists. Lookups never invent a lesson: a unit whose ids have not been written
 * yet is reported as in preparation, and the integrity check names the gap.
 */

const lessonIndex = new Map(ACADEMY_LESSONS.map((lesson) => [lesson.id, lesson]));
const stageIndex = new Map(ACADEMY_STAGES.map((stage) => [stage.id, stage]));

export const ACADEMY2_LESSONS: Lesson[] = ACADEMY_LESSONS;

export function academy2Lesson(id: string | undefined): Lesson | undefined {
  return id ? lessonIndex.get(id) : undefined;
}

export function stageById(id: AcademyStageId | string | undefined): AcademyStage | undefined {
  return id ? stageIndex.get(id as AcademyStageId) : undefined;
}

export function worldById(id: string | undefined): AcademyWorld | undefined {
  return id ? ACADEMY_WORLDS.find((world) => world.id === id) : undefined;
}

export function unitById(id: string | undefined): AcademyUnit | undefined {
  if (!id) return undefined;
  for (const world of ACADEMY_WORLDS) {
    const found = world.units.find((unit) => unit.id === id);
    if (found) return found;
  }
  return undefined;
}

export function worldForUnit(unitId: string): AcademyWorld | undefined {
  const unit = unitById(unitId);
  return unit ? worldById(unit.worldId) : undefined;
}

export function lessonsForUnit(unit: AcademyUnit): Lesson[] {
  return unit.lessonIds
    .map((id) => lessonIndex.get(id))
    .filter((lesson): lesson is Lesson => Boolean(lesson));
}

/** All units in path order, including units still in preparation. */
export const ACADEMY2_UNITS: AcademyUnit[] = ACADEMY_WORLDS.flatMap((world) => world.units);

/** Units a learner can actually open, in path order. */
export const ACADEMY2_PUBLISHED_UNITS: AcademyUnit[] = ACADEMY2_UNITS.filter(
  (unit) => lessonsForUnit(unit).length > 0,
);

export function lessonsForWorld(worldId: string): Lesson[] {
  const world = worldById(worldId);
  if (!world) return [];
  return world.units.flatMap(lessonsForUnit);
}

export function lessonsForStage(stageId: AcademyStageId): Lesson[] {
  return ACADEMY_WORLDS.filter((world) => world.stage === stageId).flatMap((world) =>
    lessonsForWorld(world.id),
  );
}

/** Unit for a lesson, from the v2 spine (a lesson can sit in more than one playlist). */
export function unitForLesson(lessonId: string): AcademyUnit | undefined {
  return ACADEMY2_UNITS.find((unit) => unit.lessonIds.includes(lessonId));
}

export function worldForLesson(lessonId: string): AcademyWorld | undefined {
  const unit = unitForLesson(lessonId);
  return unit ? worldById(unit.worldId) : undefined;
}

export function stageForLesson(lessonId: string): AcademyStage | undefined {
  const world = worldForLesson(lessonId);
  return world ? stageById(world.stage) : undefined;
}

export interface UnitCoverage {
  unit: AcademyUnit;
  world: AcademyWorld;
  stage: AcademyStage;
  lessons: Lesson[];
  /** Planned subjects to show while the unit is unwritten. */
  planned: Bi[];
  state: "published" | "in-preparation";
}

export const ACADEMY2_UNIT_COVERAGE: UnitCoverage[] = ACADEMY2_UNITS.map((unit) => {
  const world = worldById(unit.worldId);
  const stage = world ? stageById(world.stage) : undefined;
  if (!world || !stage) throw new Error(`Academy unit ${unit.id} has no world or stage`);
  const lessons = lessonsForUnit(unit);
  return {
    unit,
    world,
    stage,
    lessons,
    planned: unit.planned,
    state: lessons.length > 0 ? "published" : "in-preparation",
  };
});

export interface WorldCoverage {
  world: AcademyWorld;
  stage: AcademyStage;
  units: UnitCoverage[];
  lessons: Lesson[];
  publishedUnits: number;
  totalUnits: number;
}

export const ACADEMY2_WORLD_COVERAGE: WorldCoverage[] = ACADEMY_WORLDS.map((world) => {
  const stage = stageById(world.stage);
  if (!stage) throw new Error(`Academy world ${world.id} has no stage`);
  const units = ACADEMY2_UNIT_COVERAGE.filter((row) => row.world.id === world.id);
  return {
    world,
    stage,
    units,
    lessons: units.flatMap((row) => row.lessons),
    publishedUnits: units.filter((row) => row.state === "published").length,
    totalUnits: units.length,
  };
});

export const ACADEMY2_INVENTORY = {
  worlds: ACADEMY_WORLDS.length,
  stages: ACADEMY_STAGES.length,
  units: ACADEMY2_UNITS.length,
  publishedUnits: ACADEMY2_PUBLISHED_UNITS.length,
  unitsInPreparation: ACADEMY2_UNITS.length - ACADEMY2_PUBLISHED_UNITS.length,
  lessons: ACADEMY_LESSONS.length,
  publishedLessons: ACADEMY_LESSONS.length,
  quizQuestions: ACADEMY_LESSONS.reduce((total, lesson) => total + lesson.quiz.length, 0),
  assessmentFormats: new Set(ACADEMY_LESSONS.flatMap((lesson) => lesson.quiz.map((q) => q.kind))).size,
  scholarTracks: ACADEMY_SCHOLAR_TRACK.length,
  contentVersion: ACADEMY_CONTENT_VERSION,
} as const;

/** Completion ratio for a list of lessons, using the ids the learner completed. */
export function completionRatio(lessons: Lesson[], completed: Set<string>): number {
  if (lessons.length === 0) return 0;
  return lessons.filter((lesson) => completed.has(lesson.id)).length / lessons.length;
}

export function unitCompleted(unit: AcademyUnit, completed: Set<string>): boolean {
  const lessons = lessonsForUnit(unit);
  return lessons.length > 0 && lessons.every((lesson) => completed.has(lesson.id));
}

/**
 * Units unlock in path order. A unit opens when at least 60% of the previous
 * published unit's lessons are complete; an unpublished unit is skipped rather
 * than blocking a learner behind content that does not exist yet.
 */
export const UNIT_UNLOCK_RATIO = 0.6;

export function unitIsUnlocked(unitId: string, completed: Set<string>): boolean {
  const index = ACADEMY2_PUBLISHED_UNITS.findIndex((unit) => unit.id === unitId);
  if (index <= 0) return true;
  const previous = ACADEMY2_PUBLISHED_UNITS[index - 1];
  return completionRatio(lessonsForUnit(previous), completed) >= UNIT_UNLOCK_RATIO;
}

export function unitUnlockRequirement(unitId: string): AcademyUnit | undefined {
  const index = ACADEMY2_PUBLISHED_UNITS.findIndex((unit) => unit.id === unitId);
  return index > 0 ? ACADEMY2_PUBLISHED_UNITS[index - 1] : undefined;
}

export interface PathLesson {
  lesson: Lesson;
  unit: AcademyUnit;
  world: AcademyWorld;
  stage: AcademyStage;
  unitIndex: number;
  worldIndex: number;
}

/** Every published lesson as a point on one ordered path. */
export const ACADEMY2_PATH: PathLesson[] = ACADEMY2_UNIT_COVERAGE.filter(
  (row) => row.state === "published",
).flatMap((row) =>
  row.lessons.map((lesson) => ({
    lesson,
    unit: row.unit,
    world: row.world,
    stage: row.stage,
    unitIndex: row.unit.index,
    worldIndex: row.world.index,
  })),
);

export function nextPathLesson(
  completed: Set<string>,
  mastered: Set<string> = new Set(),
): PathLesson | undefined {
  for (const item of ACADEMY2_PATH) {
    if (!unitIsUnlocked(item.unit.id, completed)) break;
    if (!completed.has(item.lesson.id)) return item;
  }
  // Everything is complete: offer the weakest completed lesson for revision.
  return ACADEMY2_PATH.find((item) => completed.has(item.lesson.id) && !mastered.has(item.lesson.id));
}

export function pathLessonFor(lessonId: string | undefined): PathLesson | undefined {
  return lessonId ? ACADEMY2_PATH.find((item) => item.lesson.id === lessonId) : undefined;
}

export function previousPathLesson(lessonId: string): PathLesson | undefined {
  const index = ACADEMY2_PATH.findIndex((item) => item.lesson.id === lessonId);
  return index > 0 ? ACADEMY2_PATH[index - 1] : undefined;
}

export function nextLessonAfter(lessonId: string): PathLesson | undefined {
  const index = ACADEMY2_PATH.findIndex((item) => item.lesson.id === lessonId);
  return index >= 0 && index < ACADEMY2_PATH.length - 1 ? ACADEMY2_PATH[index + 1] : undefined;
}

export function scholarTrackLessonIds(track: AcademyTrack): string[] {
  return track.lessonIds.filter((id) => lessonIndex.has(id));
}

export const ACADEMY_SCHOLAR_PUBLISHED = ACADEMY_SCHOLAR_TRACK.filter(
  (track) => scholarTrackLessonIds(track).length > 0,
);

/**
 * Integrity check for the world/unit spine.
 *
 * Every unit must either publish a lesson or name what it plans to publish, and
 * every published lesson must sit on exactly one unit. A lesson that appears
 * twice would make unit rewards and unlock maths ambiguous, so it is reported.
 */
export function academy2ContentIssues(): string[] {
  const issues: string[] = [];
  if (ACADEMY_WORLDS.length !== 12) issues.push(`expected 12 worlds, found ${ACADEMY_WORLDS.length}`);
  if (ACADEMY_STAGES.length !== 5) issues.push(`expected 5 stages, found ${ACADEMY_STAGES.length}`);

  const worldIds = new Set<string>();
  const unitIds = new Set<string>();
  const lessonHome = new Map<string, string>();

  for (const world of ACADEMY_WORLDS) {
    if (worldIds.has(world.id)) issues.push(`duplicate world id ${world.id}`);
    worldIds.add(world.id);
    if (!stageById(world.stage)) issues.push(`world ${world.id} points at missing stage ${world.stage}`);
    if (world.units.length === 0) issues.push(`world ${world.id} has no units`);
    for (const unit of world.units) {
      if (unitIds.has(unit.id)) issues.push(`duplicate unit id ${unit.id}`);
      unitIds.add(unit.id);
      if (unit.worldId !== world.id) issues.push(`unit ${unit.id} is filed under the wrong world`);
      if (unit.lessonIds.length === 0 && unit.planned.length === 0) {
        issues.push(`unit ${unit.id} publishes nothing and plans nothing`);
      }
      for (const lessonId of unit.lessonIds) {
        if (!lessonIndex.has(lessonId)) issues.push(`unit ${unit.id} lists missing lesson ${lessonId}`);
        const home = lessonHome.get(lessonId);
        if (home) issues.push(`lesson ${lessonId} appears in both ${home} and ${unit.id}`);
        else lessonHome.set(lessonId, unit.id);
      }
    }
  }

  for (const lesson of ACADEMY_LESSONS) {
    if (!lessonHome.has(lesson.id)) issues.push(`lesson ${lesson.id} is not on the v2 path`);
  }

  for (const track of ACADEMY_SCHOLAR_TRACK) {
    for (const lessonId of track.lessonIds) {
      if (!lessonIndex.has(lessonId)) issues.push(`scholar track ${track.id} lists missing lesson ${lessonId}`);
    }
  }

  return issues;
}

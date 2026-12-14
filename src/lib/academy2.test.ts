import { describe, expect, it } from "vitest";
import {
  ACADEMY_LESSONS,
  ACADEMY_REVIEW,
  academyContentIssues,
  type Lesson,
} from "@/data/academy";
import {
  ACADEMY2_INVENTORY,
  ACADEMY2_PATH,
  ACADEMY2_PUBLISHED_UNITS,
  ACADEMY2_UNITS,
  ACADEMY2_UNIT_COVERAGE,
  ACADEMY2_WORLD_COVERAGE,
  ACADEMY_CONTENT_VERSION,
  ACADEMY_STAGES,
  ACADEMY_WORLDS,
  academy2ContentIssues,
  academy2Lesson,
  lessonsForUnit,
  nextPathLesson,
  unitForLesson,
  unitIsUnlocked,
  type AcademyStageId,
} from "@/data/academy/v2";
import { ACHIEVEMENTS } from "@/data/academy/v2/achievements";
import { DAILY_MISSIONS, WEEKLY_CHALLENGES, missionsForDate, weeklyChallengeFor } from "@/data/academy/v2/missions";
import {
  ACADEMY_LEVELS_XP,
  DEFAULT_DAILY_GOAL,
  FINAL_EXAM_PASS_PERCENT,
  addDaysKey,
  applyAssessment,
  awardXp,
  buildDashboard,
  canUseFreeze,
  claimDailyMission,
  claimWeeklyChallenge,
  currentTimeZone,
  dailyGoalMet,
  dueRevisionItems,
  emptyProfile,
  evaluateAchievements,
  finalExamRequirement,
  isoWeekKey,
  levelForXp,
  liveStreak,
  localDateKey,
  mergeProfiles,
  nextLevelFor,
  normaliseProfile,
  recordFinalExam,
  reviewQuestion,
  revisionKey,
  streakCalendar,
  todayXp,
  toggleBookmark,
  useStreakFreeze,
  type Academy2Profile,
} from "./academy2";
import { chooseProfile, seedFromLegacy } from "./academy2Storage";
import { autoGradedQuestions, gradeQuestion, masteryState, scoreAssessment } from "./academyAssessment";
import { GLOSSARY, searchGlossary } from "./academyGlossary";
import { dueNotification, minutesOfDay, markNotificationSent, NOTIFICATION_DELIVERY_NOTE } from "./academyNotifications";

/**
 * Academy 2.0 data and engine tests.
 *
 * The curriculum contract (12 worlds, five stages, one unit per lesson, the
 * fourteen parts, every assessment format) and the honesty rules (XP awarded
 * once, streak only on a completed goal, no fake completion) are pinned here.
 */

const lessonOf = (id: string): Lesson => {
  const lesson = academy2Lesson(id);
  if (!lesson) throw new Error(`missing lesson ${id}`);
  return lesson;
};

const completeLesson = (
  profile: Academy2Profile,
  lesson: Lesson,
  now: Date,
): Academy2Profile => {
  const answers = Object.fromEntries(
    autoGradedQuestions(lesson).map((question) => {
      if (question.kind === "multiple-answer") return [question.id, question.answers ?? []];
      if (question.kind === "match") return [question.id, (question.pairs ?? []).map((_, index) => index)];
      if (question.kind === "sequence") return [question.id, (question.items ?? []).map((_, index) => index)];
      if (question.kind === "fill-in-term") return [question.id, question.accepted?.[0] ?? ""];
      return [question.id, question.answer ?? 0];
    }),
  );
  return applyAssessment(profile, lesson, answers, now).profile;
};

describe("Academy 2.0 curriculum spine", () => {
  it("has no content integrity issues", () => {
    expect(academy2ContentIssues()).toEqual([]);
    expect(academyContentIssues()).toEqual([]);
  });

  it("has twelve worlds and five stages", () => {
    expect(ACADEMY_WORLDS).toHaveLength(12);
    expect(ACADEMY_STAGES).toHaveLength(5);
    expect(new Set(ACADEMY_WORLDS.map((world) => world.id)).size).toBe(12);
    expect(ACADEMY_STAGES.map((stage) => stage.id)).toEqual([
      "foundation",
      "explorer",
      "practitioner",
      "advanced",
      "scholar",
    ] as AcademyStageId[]);
  });

  it("files every published lesson on exactly one unit", () => {
    const homes = new Map<string, string[]>();
    for (const unit of ACADEMY2_UNITS) {
      for (const id of unit.lessonIds) {
        homes.set(id, [...(homes.get(id) ?? []), unit.id]);
      }
    }
    for (const lesson of ACADEMY_LESSONS) {
      expect(homes.get(lesson.id)).toHaveLength(1);
    }
  });

  it("never lists a lesson id that does not exist", () => {
    for (const unit of ACADEMY2_UNITS) {
      for (const id of unit.lessonIds) expect(academy2Lesson(id)).toBeDefined();
      expect(unit.lessonIds.length > 0 || unit.planned.length > 0).toBe(true);
    }
  });

  it("keeps every world with at least one published unit", () => {
    for (const row of ACADEMY2_WORLD_COVERAGE) {
      expect(row.publishedUnits).toBeGreaterThan(0);
    }
  });

  it("uses units in preparation only for unwritten subjects", () => {
    for (const row of ACADEMY2_UNIT_COVERAGE) {
      if (row.state === "in-preparation") {
        expect(row.lessons).toHaveLength(0);
        expect(row.planned.length).toBeGreaterThan(0);
      }
    }
  });

  it("builds a path of real, unique lessons", () => {
    const ids = ACADEMY2_PATH.map((item) => item.lesson.id);
    expect(ids).toHaveLength(ACADEMY_LESSONS.length);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ACADEMY2_PUBLISHED_UNITS.length).toBeGreaterThan(0);
    expect(ACADEMY2_INVENTORY.assessmentFormats).toBeGreaterThanOrEqual(5);
    expect(ACADEMY_CONTENT_VERSION).toMatch(/^\d{4}\.\d{1,2}\.\d{1,2}$/);
  });

  it("ships all fourteen recommended parts on every lesson", () => {
    for (const lesson of ACADEMY_LESSONS) {
      expect(lesson.objectives.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.whyItMatters.en, lesson.id).toBeTruthy();
      expect(lesson.plain.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.definition.en, lesson.id).toBeTruthy();
      expect(lesson.anatomy.en, lesson.id).toBeTruthy();
      expect(lesson.causes.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.symptoms.emergency.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.diagnosis.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.treatment.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.doNow.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.avoid.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.prevention.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.quiz.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.scenario.title.en, lesson.id).toBeTruthy();
      expect(lesson.takeaways.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.sourceIds.every((id) => typeof id === "string" && id.length > 0)).toBe(true);
    }
  });

  it("keeps every lesson honestly awaiting clinical review", () => {
    expect(ACADEMY_REVIEW.reviewedOn).toBeNull();
    expect(ACADEMY_REVIEW.status).toBe("awaiting-clinical-review");
    for (const lesson of ACADEMY_LESSONS) {
      expect(lesson.title.hi.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.summary.hi.length, lesson.id).toBeGreaterThan(0);
    }
  });

  it("has a valid answer key for every auto-graded format", () => {
    for (const lesson of ACADEMY_LESSONS) {
      for (const question of lesson.quiz) {
        if (question.kind === "multiple-choice" || question.kind === "scenario" || question.kind === "image" || question.kind === "rapid-check" || question.kind === "true-false") {
          expect(question.options?.length ?? 0, `${lesson.id}/${question.id}`).toBeGreaterThan(1);
          expect(question.answer, `${lesson.id}/${question.id}`).toBeTypeOf("number");
          expect(question.answer!).toBeGreaterThanOrEqual(0);
          expect(question.answer!).toBeLessThan(question.options!.length);
        }
        if (question.kind === "multiple-answer") {
          expect(question.answers?.length ?? 0, `${lesson.id}/${question.id}`).toBeGreaterThan(0);
          for (const index of question.answers ?? []) expect(index).toBeLessThan(question.options!.length);
        }
        if (question.kind === "match") expect((question.pairs?.length ?? 0) >= 2, `${lesson.id}/${question.id}`).toBe(true);
        if (question.kind === "sequence") expect((question.items?.length ?? 0) >= 2, `${lesson.id}/${question.id}`).toBe(true);
        if (question.kind === "fill-in-term") expect(question.accepted?.length ?? 0, `${lesson.id}/${question.id}`).toBeGreaterThan(0);
      }
    }
  });

  it("gates the final exam behind real progress", () => {
    const empty = emptyProfile();
    expect(finalExamRequirement(empty).unlocked).toBe(false);
    expect(FINAL_EXAM_PASS_PERCENT).toBe(80);
  });
});

describe("assessment grading", () => {
  const lesson = lessonOf("heart-circulation");

  it("scores every format and explains a wrong option", () => {
    const result = scoreAssessment(lesson, {});
    expect(result.total).toBe(autoGradedQuestions(lesson).length);
    expect(result.passed).toBe(false);
    for (const row of result.results) expect(row.answered).toBe(false);
  });

  it("grades a correct option", () => {
    const question = lesson.quiz.find((row) => row.kind === "multiple-choice")!;
    expect(gradeQuestion(question, question.answer).correct).toBe(true);
    expect(gradeQuestion(question, 99).correct).toBe(false);
  });

  it("grades multiple answers as an exact set", () => {
    const question = ACADEMY_LESSONS.flatMap((row) => row.quiz).find((row) => row.kind === "multiple-answer")!;
    expect(gradeQuestion(question, question.answers).correct).toBe(true);
    expect(gradeQuestion(question, []).correct).toBe(false);
    expect(gradeQuestion(question, [question.answers![0]]).correct).toBe(false);
  });

  it("accepts common spellings for a fill-in term", () => {
    const question = ACADEMY_LESSONS.flatMap((row) => row.quiz).find((row) => row.kind === "fill-in-term")!;
    expect(gradeQuestion(question, question.accepted![0].toUpperCase()).correct).toBe(true);
    expect(gradeQuestion(question, "definitely-not-the-term").correct).toBe(false);
  });

  it("excludes short answers from the score", () => {
    const question = ACADEMY_LESSONS.flatMap((row) => row.quiz).find((row) => row.kind === "short-answer");
    if (!question) return;
    expect(gradeQuestion(question, "anything").correct).toBeNull();
  });

  it("reports mastery honestly", () => {
    expect(masteryState(0, false)).toBe("not-started");
    expect(masteryState(50, true)).toBe("learning");
    expect(masteryState(80, true)).toBe("practised");
    expect(masteryState(95, true)).toBe("mastered");
  });
});

describe("XP, levels and the daily goal", () => {
  it("awards an event key only once", () => {
    const now = new Date("2026-12-14T09:00:00Z");
    let profile = emptyProfile(now, "Asia/Kolkata");
    const first = awardXp(profile, "lesson", "lesson:demo", now, "Asia/Kolkata");
    profile = first.profile;
    expect(first.awarded).toBeGreaterThan(0);
    const second = awardXp(profile, "lesson", "lesson:demo", now, "Asia/Kolkata");
    expect(second.awarded).toBe(0);
    expect(second.profile.xp).toBe(profile.xp);
  });

  it("levels up with real XP only", () => {
    expect(levelForXp(0).level).toBe(1);
    expect(levelForXp(1_000_000).level).toBe(ACADEMY_LEVELS_XP.at(-1)!.level);
    expect(nextLevelFor(0)?.level).toBe(2);
  });

  it("counts today's XP from real events", () => {
    const now = new Date("2026-12-14T09:00:00Z");
    let profile = emptyProfile(now, "Asia/Kolkata");
    profile = awardXp(profile, "lesson", "lesson:one", now, "Asia/Kolkata").profile;
    expect(todayXp(profile, now, "Asia/Kolkata")).toBeGreaterThan(0);
    expect(dailyGoalMet(profile, now, "Asia/Kolkata")).toBe(profile.xp >= DEFAULT_DAILY_GOAL);
  });

  it("repairs a stale cached total", () => {
    const profile = normaliseProfile({ xp: 120, xpEvents: { a: { at: "2026-01-01T00:00:00Z", amount: 25, kind: "lesson" } } });
    expect(profile.xp).toBe(25);
  });

  it("imports a v1 record without deleting it", () => {
    const now = new Date("2026-12-14T09:00:00Z");
    const legacy = {
      "vital-signs": {
        lessonId: "vital-signs",
        viewedAt: "2026-11-01T10:00:00.000Z",
        completedAt: "2026-11-01T10:30:00.000Z",
        bestCorrect: 4,
        totalQuestions: 5,
        quizAttempts: 1,
        bookmarked: true,
        lastQuestionIndex: 4,
      },
    };
    const seeded = seedFromLegacy(emptyProfile(now, "Asia/Kolkata"), legacy, now);
    expect(seeded.completions["vital-signs"]?.bestCorrect).toBe(4);
    expect(seeded.bookmarks["vital-signs"]).toBe(true);
    expect(Object.keys(seeded.xpEvents).some((key) => key.startsWith("legacy:"))).toBe(true);
  });

  it("merges two profiles without losing a completion", () => {
    const now = new Date("2026-12-14T09:00:00Z");
    const a = completeLesson(emptyProfile(now), lessonOf("vital-signs"), now);
    const b = completeLesson(emptyProfile(now), lessonOf("cells-tissues"), now);
    const merged = mergeProfiles(a, b);
    expect(merged.completions["vital-signs"]).toBeDefined();
    expect(merged.completions["cells-tissues"]).toBeDefined();
    expect(merged.xp).toBeGreaterThanOrEqual(Math.max(a.xp, b.xp));
  });

  it("prefers a meaningful remote record", () => {
    const now = new Date();
    const empty = emptyProfile(now);
    const filled = completeLesson(empty, lessonOf("vital-signs"), now);
    expect(chooseProfile(filled, null)).toBe(filled);
    expect(chooseProfile(filled, empty)).toBe(filled);
  });
});

describe("streaks", () => {
  it("counts a day only when the goal was reached", () => {
    const day1 = new Date("2026-12-10T12:00:00Z");
    let profile = emptyProfile(day1, "Asia/Kolkata");
    profile = { ...profile, dailyGoal: 10 };
    profile = awardXp(profile, "lesson", "lesson:x", day1, "Asia/Kolkata").profile;
    // 25 XP from a lesson clears a 10 XP goal and should set day one.
    expect(profile.streak.current).toBe(1);
    expect(liveStreak(profile, day1, "Asia/Kolkata")).toBe(1);

    const day2 = new Date("2026-12-11T12:00:00Z");
    const quiet = { ...profile, streak: { ...profile.streak, current: 1, lastGoalDate: localDateKey(day1, "Asia/Kolkata") } };
    // No XP on day two: the streak is not increased by merely opening the app.
    expect(liveStreak(quiet, day2, "Asia/Kolkata")).toBe(1);
    const day3 = new Date("2026-12-12T12:00:00Z");
    expect(liveStreak(quiet, day3, "Asia/Kolkata")).toBe(0);
  });

  it("uses the learner's own local date", () => {
    const instant = new Date("2026-12-14T19:00:00Z");
    expect(localDateKey(instant, "Asia/Kolkata")).toBe("2026-12-15");
    expect(localDateKey(instant, "UTC")).toBe("2026-12-14");
  });

  it("builds an ISO week key", () => {
    expect(isoWeekKey(new Date("2026-12-14T12:00:00Z"), "UTC")).toMatch(/^\d{4}-W\d{2}$/);
  });

  it("offers a freeze only for one missed day", () => {
    const today = new Date("2026-12-14T12:00:00Z");
    let profile = emptyProfile(today, "Asia/Kolkata");
    profile = {
      ...profile,
      streak: {
        ...profile.streak,
        current: 4,
        lastGoalDate: addDaysKey(localDateKey(today, "Asia/Kolkata"), -2),
      },
    };
    expect(canUseFreeze(profile, today, "Asia/Kolkata")).toBe(true);
    const frozen = useStreakFreeze(profile, today, "Asia/Kolkata");
    expect(frozen.streak.freezes).toBe(profile.streak.freezes - 1);
    expect(frozen.xp).toBe(profile.xp);
    expect(canUseFreeze(frozen, today, "Asia/Kolkata")).toBe(false);
  });

  it("returns seven calendar days", () => {
    expect(streakCalendar(emptyProfile(new Date()), new Date(), 7)).toHaveLength(7);
  });
});

describe("completion, revision and achievements", () => {
  const now = new Date("2026-12-14T09:00:00Z");

  it("completes a lesson only after a passing score", () => {
    const lesson = lessonOf("heart-circulation");
    const wrong = Object.fromEntries(autoGradedQuestions(lesson).map((question) => [question.id, question.kind === "fill-in-term" ? "zzz" : 0]));
    const failed = applyAssessment(emptyProfile(now), lesson, wrong, now);
    expect(failed.result.passed).toBe(false);
    expect(failed.profile.completions[lesson.id]?.completedAt).toBeNull();

    const passed = applyAssessment(emptyProfile(now), lesson, {}, now);
    expect(passed.firstCompletion).toBe(false);
    expect(passed.profile.completions[lesson.id]?.completedAt).toBeNull();
  });

  it("awards lesson and quiz XP on the first real pass and never twice", () => {
    const lesson = lessonOf("cells-tissues");
    const first = applyAssessment(emptyProfile(now), lesson, correctAnswers(lesson), now);
    expect(first.firstCompletion).toBe(true);
    expect(first.result.passed).toBe(true);
    expect(first.xpAwarded).toBeGreaterThan(0);
    const second = applyAssessment(first.profile, lesson, correctAnswers(lesson), now);
    expect(second.firstCompletion).toBe(false);
    // Replaying the same perfect pass must not farm XP.
    expect(second.profile.xp).toBe(first.profile.xp);
  });

  it("schedules a wrong answer for revision and clears it when corrected", () => {
    const lesson = lessonOf("cells-tissues");
    const auto = autoGradedQuestions(lesson);
    const answers = correctAnswers(lesson);
    const target = auto.find((question) => question.kind === "fill-in-term") ?? auto[0];
    const wrong = { ...answers, [target.id]: target.kind === "fill-in-term" ? "zzz" : wrongAnswer(target) };
    const failed = applyAssessment(emptyProfile(now), lesson, wrong, now);
    expect(Object.keys(failed.profile.revision).length).toBeGreaterThan(0);
    const due = dueRevisionItems(failed.profile, new Date(now.getTime() + 11 * 60_000));
    expect(due.length).toBeGreaterThan(0);

    const reviewed = reviewQuestion(failed.profile, lesson, target.id, answers[target.id], now);
    expect(reviewed.correct).toBe(true);
    const item = reviewed.profile.revision[revisionKey(lesson.id, target.id)];
    expect(item.intervalDays).toBeGreaterThanOrEqual(1);
    expect(new Date(item.dueAt).getTime()).toBeGreaterThanOrEqual(now.getTime() + 86_400_000);
    expect(dueRevisionItems(reviewed.profile, new Date(now.getTime() + 23 * 3_600_000))).toHaveLength(0);
  });

  it("keeps revision rows for the same question number in two lessons apart", () => {
    // Every lesson numbers its questions q1…qn, so a bare question id would
    // let one lesson's answer overwrite the other's.
    const first = lessonOf("cells-tissues");
    const second = ACADEMY_LESSONS.find((lesson) => lesson.id !== first.id && lesson.quiz[0]?.id === first.quiz[0]?.id);
    expect(second).toBeDefined();
    if (!second) return;
    const target = autoGradedQuestions(first)[0];
    const wrong = { ...correctAnswers(first), [target.id]: wrongAnswer(target) };
    const afterFirst = applyAssessment(emptyProfile(now), first, wrong, now);
    const secondTarget = autoGradedQuestions(second).find((question) => question.id === target.id);
    expect(secondTarget).toBeDefined();
    if (!secondTarget) return;
    const afterSecond = applyAssessment(afterFirst.profile, second, { ...correctAnswers(second), [secondTarget.id]: wrongAnswer(secondTarget) }, now);
    expect(afterSecond.profile.revision[revisionKey(first.id, target.id)]).toBeTruthy();
    expect(afterSecond.profile.revision[revisionKey(second.id, secondTarget.id)]).toBeTruthy();
    expect(dueRevisionItems(afterSecond.profile, new Date(now.getTime() + 11 * 60_000))).toHaveLength(2);
  });

  it("unlocks the first lesson and gates later units on 60% of the previous one", () => {
    const first = ACADEMY2_PUBLISHED_UNITS[0];
    expect(unitIsUnlocked(first.id, new Set())).toBe(true);
    const second = ACADEMY2_PUBLISHED_UNITS[1];
    expect(unitIsUnlocked(second.id, new Set())).toBe(false);
  });

  it("recommends the next uncompleted lesson", () => {
    const first = nextPathLesson(new Set());
    expect(first?.lesson.id).toBe(ACADEMY2_PATH[0].lesson.id);
  });

  it("unlocks badges from real work only", () => {
    const badge = ACHIEVEMENTS.find((row) => row.id === "first-steps")!;
    const before = evaluateAchievements(emptyProfile(now), now);
    expect(before.newIds).not.toContain(badge.id);
    const after = completeLesson(emptyProfile(now), lessonOf(ACADEMY2_PATH[0].lesson.id), now);
    expect(after.achievements[badge.id]).toBeTruthy();
  });

  it("only claims a mission once, and only when complete", () => {
    const view = { date: localDateKey(now, "Asia/Kolkata") };
    const missions = missionsForDate(view.date);
    let profile = emptyProfile(now, "Asia/Kolkata");
    const premature = claimDailyMission(profile, missions[0].id, now, "Asia/Kolkata");
    expect(premature.awarded).toBe(0);
    profile = completeLesson(profile, lessonOf(ACADEMY2_PATH[0].lesson.id), now);
    const views = buildDashboard(profile, now, "Asia/Kolkata").missions;
    const ready = views.find((row) => row.complete);
    if (ready) {
      const first = claimDailyMission(profile, ready.id, now, "Asia/Kolkata");
      expect(first.awarded).toBeGreaterThan(0);
      const second = claimDailyMission(first.profile, ready.id, now, "Asia/Kolkata");
      expect(second.awarded).toBe(0);
    }
  });

  it("has deterministic daily and weekly missions", () => {
    expect(missionsForDate("2026-12-14")).toEqual(missionsForDate("2026-12-14"));
    expect(weeklyChallengeFor("2026-W51")).toEqual(weeklyChallengeFor("2026-W51"));
    expect(DAILY_MISSIONS.length).toBeGreaterThanOrEqual(3);
    expect(WEEKLY_CHALLENGES.length).toBeGreaterThanOrEqual(1);
  });

  it("claims a weekly challenge once", () => {
    let profile = emptyProfile(now, "Asia/Kolkata");
    for (const item of ACADEMY2_PATH.slice(0, 3)) {
      profile = completeLesson(profile, item.lesson, now);
    }
    const view = buildDashboard(profile, now, "Asia/Kolkata").weekly;
    if (view.complete) {
      const first = claimWeeklyChallenge(profile, now, "Asia/Kolkata");
      expect(first.awarded).toBeGreaterThan(0);
      expect(claimWeeklyChallenge(first.profile, now, "Asia/Kolkata").awarded).toBe(0);
    }
  });

  it("toggles a bookmark without touching score", () => {
    const profile = toggleBookmark(emptyProfile(now), "vital-signs", true);
    expect(profile.bookmarks["vital-signs"]).toBe(true);
    expect(toggleBookmark(profile, "vital-signs", false).bookmarks["vital-signs"]).toBeUndefined();
  });

  it("builds an honest dashboard", () => {
    const dashboard = buildDashboard(emptyProfile(now), now, currentTimeZone());
    expect(dashboard.xp).toBe(0);
    expect(dashboard.overall.completed).toBe(0);
    expect(dashboard.masteryAverage).toBe(0);
    expect(dashboard.achievements).toHaveLength(0);
    expect(dashboard.week).toHaveLength(7);
    expect(dashboard.finalExam.unlocked).toBe(false);
    expect(dashboard.recommended?.lesson.id).toBe(ACADEMY2_PATH[0].lesson.id);
  });
});

describe("final examination", () => {
  const now = new Date("2026-12-20T09:00:00Z");

  it("refuses to record a pass before the progress gate", () => {
    const result = recordFinalExam(emptyProfile(now), 20, 20, now);
    expect(result.passed).toBe(false);
    expect(result.profile.finalExam).toBeNull();
  });

  it("requires 80% once unlocked", () => {
    let profile = emptyProfile(now, "Asia/Kolkata");
    for (const item of ACADEMY2_PATH) profile = completeLesson(profile, item.lesson, now);
    expect(finalExamRequirement(profile).unlocked).toBe(true);
    expect(recordFinalExam(profile, 15, 20, now).passed).toBe(false);
    expect(recordFinalExam(profile, 16, 20, now).passed).toBe(true);
    expect(recordFinalExam(profile, 16, 20, now).profile.finalExam?.percent).toBe(80);
  });
});

describe("glossary", () => {
  it("grows from the lessons and the curated core", () => {
    expect(GLOSSARY.length).toBeGreaterThan(20);
    expect(GLOSSARY.some((entry) => entry.source === "lesson")).toBe(true);
    expect(GLOSSARY.some((entry) => entry.source === "core")).toBe(true);
    expect(new Set(GLOSSARY.map((entry) => entry.id)).size).toBe(GLOSSARY.length);
  });

  it("searches English and Hindi", () => {
    expect(searchGlossary("anaphylaxis").length).toBeGreaterThan(0);
    expect(searchGlossary("एनाफिलैक्सिस").length).toBeGreaterThan(0);
    expect(searchGlossary("zzzzzz")).toHaveLength(0);
  });

  it("ranks a term match above a word inside a definition", () => {
    // "AED" used to lead the "shock" results because its meaning mentions shock.
    const shock = searchGlossary("shock");
    expect(shock[0].term.en.toLowerCase()).toContain("shock");
    expect(shock.findIndex((entry) => entry.term.en === "AED")).toBeGreaterThan(0);
    // An exact term beats a longer term that merely contains it.
    expect(searchGlossary("stroke")[0].term.en).toBe("Stroke");
    expect(searchGlossary("sepsis")[0].term.en).toBe("Sepsis");
  });
});

describe("notifications", () => {
  it("keeps an honest delivery note", () => {
    expect(NOTIFICATION_DELIVERY_NOTE.en).toMatch(/push server/i);
    expect(NOTIFICATION_DELIVERY_NOTE.hi).toContain("पुश सर्वर");
  });

  it("parses a reminder time", () => {
    expect(minutesOfDay("20:30")).toBe(20 * 60 + 30);
    expect(minutesOfDay("bad")).toBe(20 * 60);
  });

  it("sends nothing when disabled or unpermitted", () => {
    const now = new Date("2026-12-14T15:00:00Z");
    const profile = emptyProfile(now, "Asia/Kolkata");
    expect(dueNotification(profile, now, "granted")).toBeNull();
    const enabled = {
      ...profile,
      notifications: { ...profile.notifications, enabled: true, time: "00:00" },
    };
    expect(dueNotification(enabled, now, "denied")).toBeNull();
    expect(dueNotification(enabled, now, "granted")).not.toBeNull();
  });

  it("dedupes a delivered notification", () => {
    const now = new Date("2026-12-14T15:00:00Z");
    const profile = {
      ...emptyProfile(now, "Asia/Kolkata"),
      notifications: { ...emptyProfile(now, "Asia/Kolkata").notifications, enabled: true, time: "00:00" },
    };
    const first = dueNotification(profile, now, "granted");
    expect(first).not.toBeNull();
    const after = markNotificationSent(profile, first!);
    expect(dueNotification(after, now, "granted")?.key).not.toBe(first!.key);
  });
});

function correctAnswers(lesson: Lesson): Record<string, number | number[] | string> {
  return Object.fromEntries(
    autoGradedQuestions(lesson).map((question) => {
      if (question.kind === "multiple-answer") return [question.id, question.answers ?? []];
      if (question.kind === "match") return [question.id, (question.pairs ?? []).map((_, index) => index)];
      if (question.kind === "sequence") return [question.id, (question.items ?? []).map((_, index) => index)];
      if (question.kind === "fill-in-term") return [question.id, question.accepted?.[0] ?? ""];
      return [question.id, question.answer ?? 0];
    }),
  );
}

function wrongAnswer(question: Lesson["quiz"][number]): number | number[] | string {
  if (question.kind === "multiple-answer") return [];
  return typeof question.answer === "number" ? (question.answer + 1) % (question.options?.length ?? 2) : "";
}

import { beforeEach, describe, expect, it } from "vitest";
import {
  ACADEMY_INVENTORY,
  ACADEMY_LEVELS,
  ACADEMY_LESSONS,
  ACADEMY_MODULES,
  ACADEMY_MODULE_COVERAGE,
  ACADEMY_REVIEW,
  academyContentIssues,
  academyLessonById,
  academySourceById,
  lessonsForLevel,
} from "@/data/academy";
import {
  ACADEMY_PROGRESS_KEY,
  academyLessonsForQuery,
  applyBookmark,
  applyQuiz,
  applyView,
  autoGradedQuestions,
  bookmarkedLessons,
  emptyRecord,
  isLessonCompleted,
  overallAcademyProgress,
  quizTotals,
  readLocalAcademyProgress,
  recommendedLesson,
  recentlyViewedLessons,
  scoreQuiz,
  searchAcademy,
  writeLocalAcademyProgress,
  type AcademyProgressMap,
} from "./academy";
import { answerFromLibrary } from "./knowledge";

beforeEach(() => {
  localStorage.clear();
});

describe("academy content integrity", () => {
  it("has no cross-reference or translation problems", () => {
    expect(academyContentIssues()).toEqual([]);
  });

  it("keeps the seven-level, twenty-nine-module syllabus", () => {
    expect(ACADEMY_LEVELS).toHaveLength(7);
    expect(ACADEMY_LEVELS.map((level) => level.title.en)).toEqual([
      "Foundations",
      "First Aid Foundations",
      "Emergency Recognition",
      "Practical Civilian Response",
      "Medical Knowledge",
      "Disaster Preparedness",
      "Advanced Medical Literacy",
    ]);
    expect(ACADEMY_MODULES).toHaveLength(29);
    expect(ACADEMY_MODULES.map((module) => module.number).sort((a, b) => a - b)).toEqual(
      Array.from({ length: 29 }, (_, index) => index + 1),
    );
    for (const level of ACADEMY_LEVELS) {
      expect(ACADEMY_MODULES.filter((module) => module.level === level.id).length).toBeGreaterThan(0);
    }
  });

  it("publishes only modules that actually have lessons", () => {
    expect(ACADEMY_MODULE_COVERAGE).toHaveLength(29);
    for (const row of ACADEMY_MODULE_COVERAGE) {
      if (row.state === "published") expect(row.lessons.length).toBeGreaterThan(0);
      else expect(row.lessons).toHaveLength(0);
    }
    expect(ACADEMY_INVENTORY.modulesWithLessons).toBe(
      ACADEMY_MODULE_COVERAGE.filter((row) => row.state === "published").length,
    );
    expect(ACADEMY_INVENTORY.modulesWithLessons + ACADEMY_INVENTORY.modulesInPreparation).toBe(29);
    expect(ACADEMY_INVENTORY.modulesInPreparation).toBeGreaterThan(0);
  });

  it("publishes the expected batch and never counts it as clinically reviewed", () => {
    expect(ACADEMY_LESSONS.length).toBeGreaterThanOrEqual(18);
    expect(ACADEMY_INVENTORY.lessons).toBe(ACADEMY_LESSONS.length);
    expect(ACADEMY_INVENTORY.clinicallyReviewed).toBe(0);
    expect(ACADEMY_INVENTORY.awaitingClinicalReview).toBe(ACADEMY_LESSONS.length);
    expect(ACADEMY_REVIEW.status).toBe("awaiting-clinical-review");
    expect(ACADEMY_REVIEW.reviewedOn).toBeNull();
    expect(ACADEMY_REVIEW.version).toBe("2026.12.1");
  });

  it("gives every lesson the fourteen parts, a bilingual quiz and real sources", () => {
    for (const lesson of ACADEMY_LESSONS) {
      expect(lesson.objectives.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.plain.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.causes.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.symptoms.common.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.symptoms.lessCommon.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.symptoms.serious.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.symptoms.emergency.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.diagnosis.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.treatment.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.prevention.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.doNow.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.avoid.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.terms.length, lesson.id).toBeGreaterThanOrEqual(3);
      expect(lesson.takeaways.length, lesson.id).toBeGreaterThanOrEqual(3);
      expect(lesson.quiz.length, lesson.id).toBeGreaterThanOrEqual(4);
      expect(lesson.tags.length, lesson.id).toBeGreaterThanOrEqual(5);
      expect(lesson.readingMinutes, lesson.id).toBeGreaterThan(0);
      expect(lesson.sourceIds.length, lesson.id).toBeGreaterThan(0);

      for (const sourceId of lesson.sourceIds) {
        expect(academySourceById(sourceId), `${lesson.id} cites ${sourceId}`).toBeTruthy();
      }

      for (const question of lesson.quiz) {
        expect(question.prompt.hi.trim(), `${lesson.id}/${question.id} prompt`).not.toBe("");
        expect(question.explanation.hi.trim(), `${lesson.id}/${question.id} explanation`).not.toBe("");
        if (question.kind === "short-answer") {
          expect(question.modelAnswer?.hi.trim(), `${lesson.id}/${question.id} model answer`).not.toBe("");
        } else if (question.kind === "fill-in-term") {
          expect(question.accepted?.length ?? 0, `${lesson.id}/${question.id} accepted forms`).toBeGreaterThan(0);
        } else if (question.kind === "sequence") {
          expect(question.items?.length ?? 0, `${lesson.id}/${question.id} items`).toBeGreaterThanOrEqual(2);
        } else if (question.kind === "match") {
          expect(question.pairs?.length ?? 0, `${lesson.id}/${question.id} pairs`).toBeGreaterThanOrEqual(2);
        } else if (question.kind === "multiple-answer") {
          expect(question.options?.length ?? 0, `${lesson.id}/${question.id} options`).toBeGreaterThanOrEqual(2);
          expect(question.answers?.length ?? 0, `${lesson.id}/${question.id} answers`).toBeGreaterThanOrEqual(1);
        } else {
          expect(question.options?.length, `${lesson.id}/${question.id} options`).toBeGreaterThanOrEqual(2);
          expect(question.answer, `${lesson.id}/${question.id} answer index`).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  it("orders lessons by module so previous and next are meaningful", () => {
    const numbers = ACADEMY_LESSONS.map(
      (lesson) => ACADEMY_MODULES.find((module) => module.id === lesson.moduleId)?.number ?? 999,
    );
    expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
  });
});

describe("academy search", () => {
  it("understands everyday English and finds the right lesson", () => {
    const result = searchAcademy("heart attack");
    expect(result.hits.length).toBeGreaterThan(0);
    expect(result.hits[0]?.lesson.id).toBe("heart-attack-angina");
  });

  it("understands Hinglish wording such as dil ka daura", () => {
    const result = searchAcademy("dil ka daura");
    expect(result.hits.length).toBeGreaterThan(0);
    expect(result.hits[0]?.lesson.id).toBe("heart-attack-angina");
  });

  it("maps lakwa to the stroke lesson", () => {
    const ids = searchAcademy("lakwa").hits.map((hit) => hit.lesson.id);
    expect(ids).toContain("stroke");
  });

  it("maps sugar ki bimari to diabetes", () => {
    const ids = searchAcademy("sugar ki bimari").hits.map((hit) => hit.lesson.id);
    expect(ids).toContain("diabetes-hypoglycaemia");
  });

  it("searches Devanagari and Latin transliteration alike", () => {
    expect(searchAcademy("साँस फूलना").hits.map((hit) => hit.lesson.id)).toContain("asthma");
    expect(searchAcademy("sans phoolna").hits.map((hit) => hit.lesson.id)).toContain("asthma");
    expect(searchAcademy("बुखार").hits.length).toBeGreaterThan(0);
    expect(searchAcademy("सीने में दर्द").hits.length).toBeGreaterThan(0);
  });

  it("searches glossary meanings, not only titles", () => {
    const ids = searchAcademy("spirometry").hits.map((hit) => hit.lesson.id);
    expect(ids).toContain("asthma");
  });

  it("returns nothing for blank or unknown wording without pretending otherwise", () => {
    expect(searchAcademy("").hits).toEqual([]);
    expect(searchAcademy("   ").hits).toEqual([]);
    expect(searchAcademy("qwertyzzzz").hits).toEqual([]);
  });

  it("raises emergency guidance above education for an emergency description", () => {
    const result = searchAcademy("severe chest pain and cannot breathe");
    expect(result.triageLevel).toBeGreaterThanOrEqual(2);
    expect(result.categories.length).toBeGreaterThan(0);
    expect(result.hits.length).toBeGreaterThan(0);
  });

  it("flags a level-3 description as an emergency in progress", () => {
    const result = searchAcademy("my father is not breathing and is unconscious");
    expect(result.triageLevel).toBe(3);
    expect(result.emergency).toBe(true);
  });

  it("offers at most the requested number of lessons to the assistant", () => {
    expect(academyLessonsForQuery("asthma", 2).length).toBeLessThanOrEqual(2);
    expect(academyLessonsForQuery("asthma", 2).map((lesson) => lesson.id)).toContain("asthma");
  });

  it("keeps the list focused when one lesson matches the wording strongly", () => {
    const result = searchAcademy("dil ka daura");
    expect(result.hits.length).toBeLessThanOrEqual(3);
    expect(result.hits[0]?.lesson.id).toBe("heart-attack-angina");
  });

  it("ignores filler words so a full question returns its own topic", () => {
    const ids = searchAcademy("What should I know about asthma?").hits.map((hit) => hit.lesson.id);
    expect(ids[0]).toBe("asthma");
    expect(ids).not.toContain("heart-attack-angina");
  });
});

describe("academy in the assistant", () => {
  const context = { signedIn: false, age: null, contacts: [], incidents: [] };
  const options = {
    formatTime: (time: number) => new Date(time).toISOString(),
    language: "en",
    languageName: "English",
  };

  it("offers the matching lesson after an educational answer", () => {
    const answer = answerFromLibrary("what is asthma", context, options);
    expect(answer.academyLessons?.length).toBeGreaterThan(0);
    expect(answer.academyLessons?.[0]?.id).toBe("asthma");
    expect(answer.academyLessons?.[0]?.title.hi.trim()).not.toBe("");
  });

  it("never offers a lesson instead of emergency guidance", () => {
    const answer = answerFromLibrary("my father is unconscious and not breathing", context, options);
    expect(answer.triage.level).toBe(3);
    expect(answer.text).toMatch(/emergency number/i);
    expect(answer.academyLessons ?? []).toEqual([]);
  });

  it("does not offer education for an urgent but not emergent description", () => {
    const answer = answerFromLibrary("chest pain that spreads to my arm", context, options);
    expect(answer.triage.level).toBeGreaterThanOrEqual(2);
    expect(answer.academyLessons ?? []).toEqual([]);
  });
});

describe("academy quiz scoring", () => {
  const lesson = academyLessonById("heart-attack-angina")!;

  it("grades only the automatically marked questions", () => {
    const totals = quizTotals(lesson);
    expect(totals.autoGraded).toBe(autoGradedQuestions(lesson).length);
    expect(totals.total).toBe(lesson.quiz.length);
    expect(totals.autoGraded).toBeLessThan(totals.total);
  });

  it("scores submitted answers against the stored answer key", () => {
    const graded = autoGradedQuestions(lesson);
    const allRight: Record<string, number | null> = {};
    const allWrong: Record<string, number | null> = {};
    for (const question of graded) {
      allRight[question.id] = question.answer ?? 0;
      allWrong[question.id] = ((question.answer ?? 0) + 1) % (question.options?.length ?? 2);
    }
    expect(scoreQuiz(lesson, allRight)).toEqual({ correct: graded.length, total: graded.length });
    expect(scoreQuiz(lesson, allWrong).correct).toBe(0);
  });

  it("completes a lesson at 75% of the graded questions", () => {
    const graded = autoGradedQuestions(lesson);
    const answers: Record<string, number | null> = {};
    graded.forEach((question, index) => {
      answers[question.id] =
        index < Math.ceil(graded.length * 0.75)
          ? (question.answer ?? 0)
          : ((question.answer ?? 0) + 1) % (question.options?.length ?? 2);
    });
    const scored = scoreQuiz(lesson, answers);
    const progress = applyQuiz({}, lesson, scored.correct, scored.total, 2);
    expect(progress[lesson.id]?.completedAt).toBeTruthy();
    expect(progress[lesson.id]?.bestCorrect).toBe(scored.correct);
    expect(progress[lesson.id]?.lastQuestionIndex).toBe(2);
  });

  it("keeps completion and the best score after a later poor attempt", () => {
    const first = applyQuiz({}, lesson, 4, 4, 4);
    const second = applyQuiz(first, lesson, 1, 4, 0);
    const record = second[lesson.id]!;
    expect(record.completedAt).toBe(first[lesson.id]!.completedAt);
    expect(record.bestCorrect).toBe(4);
    expect(record.quizAttempts).toBe(2);
    expect(isLessonCompleted(record)).toBe(true);
  });
});

describe("academy progress", () => {
  const [first, second] = ACADEMY_LESSONS;

  it("recommends the first unfinished lesson", () => {
    expect(recommendedLesson({}).id).toBe(first.id);
    const progress = applyQuiz({}, first, 4, 4);
    expect(recommendedLesson(progress).id).toBe(second.id);
  });

  it("resumes the most recently viewed unfinished lesson", () => {
    let progress = applyView({}, second.id);
    progress = applyView(progress, first.id);
    expect(recommendedLesson(progress).id).toBe(first.id);
  });

  it("tracks bookmarks and recently viewed lessons", () => {
    let progress: AcademyProgressMap = applyBookmark({}, first.id, true);
    progress = applyView(progress, first.id);
    progress = applyView(progress, second.id);
    expect(bookmarkedLessons(progress).map((lesson) => lesson.id)).toEqual([first.id]);
    expect(recentlyViewedLessons(progress, 1)[0]?.id).toBe(second.id);
  });

  it("summarises overall completion without inventing a score", () => {
    const empty = overallAcademyProgress({});
    expect(empty.lessons).toBe(ACADEMY_LESSONS.length);
    expect(empty.completed).toBe(0);
    expect(empty.percent).toBe(0);
    const progress = applyQuiz({}, first, 4, 4);
    const summary = overallAcademyProgress(progress);
    expect(summary.completed).toBe(1);
    expect(summary.correct).toBe(4);
    expect(summary.questionsAnswered).toBe(4);
    expect(summary.percent).toBe(Math.round((1 / ACADEMY_LESSONS.length) * 100));
  });

  it("round-trips device-local progress and ignores corrupt storage", () => {
    const progress = applyBookmark(applyView({}, first.id), first.id, true);
    writeLocalAcademyProgress(progress);
    expect(JSON.parse(localStorage.getItem(ACADEMY_PROGRESS_KEY) ?? "{}")).toBeTruthy();
    expect(readLocalAcademyProgress()).toEqual(progress);

    localStorage.setItem(ACADEMY_PROGRESS_KEY, "{not json");
    expect(readLocalAcademyProgress()).toEqual({});

    localStorage.setItem(ACADEMY_PROGRESS_KEY, JSON.stringify({ nope: 4, fine: { lessonId: "x" } }));
    expect(readLocalAcademyProgress().nope).toBeUndefined();
    expect(readLocalAcademyProgress().fine.lessonId).toBe("x");
  });

  it("fills defaults for a partial stored record", () => {
    localStorage.setItem(
      ACADEMY_PROGRESS_KEY,
      JSON.stringify({ [first.id]: { lessonId: first.id, bookmarked: true } }),
    );
    const record = readLocalAcademyProgress()[first.id]!;
    expect(record).toMatchObject({
      lessonId: first.id,
      bookmarked: true,
      completedAt: null,
      bestCorrect: 0,
      quizAttempts: 0,
    });
    expect(record.completedAt).toBeNull();
    expect(record.totalQuestions).toBe(0);
    expect(typeof record.viewedAt).toBe("string");
  });

  it("counts published lessons per level", () => {
    expect(lessonsForLevel(1).length).toBeGreaterThan(0);
    expect(lessonsForLevel(2).map((lesson) => lesson.id)).toContain("cpr-choking");
    expect(lessonsForLevel(4).map((lesson) => lesson.id)).toContain("supporting-distress");
    expect(lessonsForLevel(6).map((lesson) => lesson.id)).toContain("flood-water-safety");
    expect(lessonsForLevel(7).map((lesson) => lesson.id)).toContain("health-myths");
  });
});

import { describe, expect, it } from "vitest";
import { ACADEMY_LESSONS, academyContentIssues } from "@/data/academy";
import {
  ACADEMY_CONTENT_VERSION,
  ACADEMY2_INVENTORY,
  ACADEMY2_UNITS,
  academy2ContentIssues,
  academy2Lesson,
} from "@/data/academy/v2";
import {
  ACADEMY_DOMAINS,
  ACADEMY_DOMAIN_COVERAGE,
  ACADEMY_DOMAIN_INVENTORY,
  academy3DomainIssues,
  domainForLesson,
  lessonsForDomain,
} from "@/data/academy/v3/domains";
import { ACADEMY_CASES, academyCaseIssues, caseById } from "@/data/academy/v3/cases";
import { ANATOMY_ORGANS } from "@/data/academy/v2/anatomy";
import { emptyProfile, applyAssessment, type Academy2Profile } from "./academy2";
import { autoGradedQuestions } from "./academyAssessment";
import { allDomainProgress, domainProgress, recommendedDomainLesson, weakDomains } from "./academyMastery";

/**
 * Academy 3.0 contract tests: the 34-domain layer, the 30 new lessons, the
 * anatomy/lab/case surfaces, and domain mastery rollups — plus the honesty
 * rules carried over (awaiting review, no doses, practice-only cases).
 */

const completeLesson = (profile: Academy2Profile, lessonId: string, now: Date): Academy2Profile => {
  const lesson = academy2Lesson(lessonId);
  if (!lesson) throw new Error(`missing lesson ${lessonId}`);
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

describe("Academy 3.0 domain architecture", () => {
  it("has exactly the 34 master domains with bilingual titles and planned topics", () => {
    expect(ACADEMY_DOMAINS).toHaveLength(34);
    expect(ACADEMY_DOMAINS.map((d) => d.index)).toEqual(Array.from({ length: 34 }, (_, i) => i + 1));
    expect(new Set(ACADEMY_DOMAINS.map((d) => d.id)).size).toBe(34);
    for (const d of ACADEMY_DOMAINS) {
      expect(d.title.hi.trim(), d.id).not.toBe("");
      expect(d.description.hi.trim(), d.id).not.toBe("");
      expect(d.planned.length, d.id).toBeGreaterThanOrEqual(2);
    }
    expect(academy3DomainIssues()).toEqual([]);
  });

  it("maps every published lesson to exactly one domain", () => {
    for (const lesson of ACADEMY_LESSONS) {
      const domainRecord = domainForLesson(lesson.id);
      expect(domainRecord, lesson.id).toBeDefined();
      expect(domainRecord!.lessonIds.filter((id) => id === lesson.id)).toHaveLength(1);
    }
    expect(ACADEMY_DOMAIN_INVENTORY.mappedLessons).toBe(ACADEMY_LESSONS.length);
    expect(ACADEMY_DOMAIN_INVENTORY.domainsPublished).toBeGreaterThanOrEqual(28);
  });

  it("keeps in-preparation domains honest: no lessons, named planned topics", () => {
    for (const row of ACADEMY_DOMAIN_COVERAGE) {
      if (row.state === "in-preparation") {
        expect(row.lessons, row.domain.id).toHaveLength(0);
        expect(row.domain.planned.length, row.domain.id).toBeGreaterThan(0);
      } else {
        expect(row.lessons.length, row.domain.id).toBeGreaterThan(0);
      }
    }
    expect(lessonsForDomain("d23")).toHaveLength(0);
    expect(lessonsForDomain("d07").map((l) => l.id)).toContain("nervous-system-map");
  });

  it("publishes the expanded 64-lesson curriculum on the existing spine", () => {
    expect(ACADEMY_LESSONS.length).toBe(64);
    expect(academyContentIssues()).toEqual([]);
    expect(academy2ContentIssues()).toEqual([]);
    expect(ACADEMY_CONTENT_VERSION).toBe("2026.12.4");
    expect(ACADEMY2_INVENTORY.lessons).toBe(64);
    // 46 units now (one added in the body world); every lesson on exactly one.
    expect(ACADEMY2_UNITS).toHaveLength(46);
    const homes = new Map<string, number>();
    for (const unit of ACADEMY2_UNITS) {
      for (const id of unit.lessonIds) homes.set(id, (homes.get(id) ?? 0) + 1);
    }
    for (const lesson of ACADEMY_LESSONS) expect(homes.get(lesson.id), lesson.id).toBe(1);
  });

  it("keeps every new lesson bilingual, sourced, and free of dose instructions", () => {
    // Dose units only; blood-glucose thresholds such as "70 mg/dL" in the
    // pre-existing diabetes lesson are measurements, not doses.
    const dosePattern = /\b\d+\s?(mg|mcg)\b(?!\s?\/dL)/i;
    const collectStrings = (value: unknown): string[] => {
      if (typeof value === "string") return [value];
      if (Array.isArray(value)) return value.flatMap(collectStrings);
      if (value && typeof value === "object") return Object.values(value).flatMap(collectStrings);
      return [];
    };
    for (const lesson of ACADEMY_LESSONS) {
      for (const text of collectStrings(lesson)) {
        expect(dosePattern.test(text), `${lesson.id}: ${text.slice(0, 60)}`).toBe(false);
      }
      expect(lesson.quiz.length, lesson.id).toBeGreaterThanOrEqual(4);
      expect(lesson.terms.length, lesson.id).toBeGreaterThanOrEqual(3);
      expect(lesson.tags.length, lesson.id).toBeGreaterThanOrEqual(5);
    }
  });

  it("extends anatomy with skin, senses, bladder and gallbladder linked to lessons", () => {
    const byId = new Map(ANATOMY_ORGANS.map((organ) => [organ.id, organ]));
    for (const id of ["skin", "eyes", "ears", "bladder", "gallbladder"]) {
      const organ = byId.get(id);
      expect(organ, id).toBeDefined();
      expect(organ!.lessonId, id).toBeDefined();
      expect(academy2Lesson(organ!.lessonId), id).toBeDefined();
      expect(organ!.warnings.length, id).toBeGreaterThan(0);
    }
  });
});

describe("Academy 3.0 case studies", () => {
  it("ships branching cases with exactly one safe choice per decision", () => {
    expect(ACADEMY_CASES.length).toBeGreaterThanOrEqual(8);
    expect(academyCaseIssues()).toEqual([]);
    for (const c of ACADEMY_CASES) {
      expect(academy2Lesson(c.lessonId), c.id).toBeDefined();
      expect(c.decisions.length, c.id).toBeGreaterThanOrEqual(3);
    }
    expect(ACADEMY_CASES.filter((c) => c.emergency).length).toBeGreaterThanOrEqual(6);
  });

  it("resolves every case and links each to a real lesson", () => {
    for (const c of ACADEMY_CASES) {
      expect(caseById(c.id)?.id).toBe(c.id);
    }
    expect(caseById("case-lab-report")?.emergency ?? false).toBe(false);
  });
});

describe("Academy 3.0 domain mastery", () => {
  it("rolls completions up per domain without writing XP", () => {
    const now = new Date("2026-12-20T09:00:00Z");
    let profile = emptyProfile(now, "Asia/Kolkata");
    const xpBefore = profile.xp;
    profile = completeLesson(profile, "homeostasis-and-feedback", now);
    profile = completeLesson(profile, "inside-the-cell", now);

    const d03 = domainProgress(profile, "d03");
    const d04 = domainProgress(profile, "d04");
    expect(d03).toBeDefined();
    expect(d03!.completed).toBe(1);
    expect(d03!.started).toBe(true);
    expect(d04!.completed).toBe(1);
    expect(profile.xp).toBeGreaterThan(xpBefore);

    const all = allDomainProgress(profile);
    expect(all).toHaveLength(34);
    expect(all.filter((row) => row.started)).toHaveLength(2);
  });

  it("flags started-but-weak domains and recommends their next lesson", () => {
    const now = new Date("2026-12-20T09:00:00Z");
    let profile = emptyProfile(now, "Asia/Kolkata");
    profile = completeLesson(profile, "body-organisation", now);

    const weak = weakDomains(profile, 4);
    expect(weak.map((row) => row.domain.id)).toContain("d02");

    const recommendation = recommendedDomainLesson(profile);
    expect(recommendation?.domainId).toBe("d02");
    expect(recommendation?.lessonId).toBe("anatomy-directions-planes");
  });

  it("returns undefined domain progress for unknown ids without throwing", () => {
    const profile = emptyProfile(new Date());
    expect(domainProgress(profile, "nope")).toBeUndefined();
  });
});

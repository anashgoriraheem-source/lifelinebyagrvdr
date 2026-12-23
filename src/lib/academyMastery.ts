import { ACADEMY_LESSONS } from "@/data/academy";
import { ACADEMY_DOMAIN_COVERAGE, ACADEMY_DOMAINS, domainById, type AcademyDomain } from "@/data/academy/v3/domains";
import type { Academy2Profile } from "./academy2";

/**
 * Domain mastery rollups for Academy 3.0.
 *
 * Pure functions over the existing Academy 2.0 profile: completions and
 * mastery percentages already stored there are aggregated per domain. No new
 * storage, no answers, no XP writes — this layer only reads.
 */

export interface DomainProgress {
  domain: AcademyDomain;
  lessons: number;
  completed: number;
  percent: number;
  /** Average stored mastery over completed lessons in the domain. */
  masteryAverage: number;
  started: boolean;
}

function completedSet(profile: Academy2Profile): Set<string> {
  return new Set(
    Object.values(profile.completions)
      .filter((completion) => completion.completedAt)
      .map((completion) => completion.lessonId),
  );
}

export function domainProgress(profile: Academy2Profile, domainId: string): DomainProgress | undefined {
  const domainRecord = domainById(domainId);
  if (!domainRecord) return undefined;
  const done = completedSet(profile);
  const lessons = ACADEMY_LESSONS.filter((lesson) => domainRecord.lessonIds.includes(lesson.id));
  const completedLessons = lessons.filter((lesson) => done.has(lesson.id));
  const masteryValues = completedLessons
    .map((lesson) => profile.completions[lesson.id]?.mastery ?? 0)
    .filter((value) => value > 0);
  return {
    domain: domainRecord,
    lessons: lessons.length,
    completed: completedLessons.length,
    percent: lessons.length ? Math.round((completedLessons.length / lessons.length) * 100) : 0,
    masteryAverage: masteryValues.length
      ? Math.round(masteryValues.reduce((sum, value) => sum + value, 0) / masteryValues.length)
      : 0,
    started: lessons.some((lesson) => Boolean(profile.completions[lesson.id])),
  };
}

export function allDomainProgress(profile: Academy2Profile): DomainProgress[] {
  return ACADEMY_DOMAINS.map((domainRecord) => domainProgress(profile, domainRecord.id)!).filter(Boolean);
}

/**
 * Weak domains: started domains with low completion or low mastery, weakest
 * first. Unstarted domains are not weaknesses; they are invitations.
 */
export function weakDomains(profile: Academy2Profile, limit = 4): DomainProgress[] {
  return allDomainProgress(profile)
    .filter((row) => row.started && row.lessons > 0 && (row.percent < 100 || row.masteryAverage < 75))
    .sort((a, b) => {
      const scoreA = a.percent + a.masteryAverage;
      const scoreB = b.percent + b.masteryAverage;
      return scoreA - scoreB || a.domain.index - b.domain.index;
    })
    .slice(0, limit);
}

/** Strongest unfinished domain lesson to recommend next, or undefined. */
export function recommendedDomainLesson(profile: Academy2Profile): { lessonId: string; domainId: string } | undefined {
  const done = completedSet(profile);
  // Prefer continuing the weakest started domain, else the first unfinished
  // lesson of the earliest published domain.
  const weak = weakDomains(profile, 1)[0];
  const ordered = weak
    ? [weak.domain, ...ACADEMY_DOMAINS.filter((d) => d.id !== weak.domain.id)]
    : ACADEMY_DOMAINS;
  for (const domainRecord of ordered) {
    const lesson = ACADEMY_LESSONS.find(
      (candidate) => domainRecord.lessonIds.includes(candidate.id) && !done.has(candidate.id),
    );
    if (lesson) return { lessonId: lesson.id, domainId: domainRecord.id };
  }
  return undefined;
}

export const DOMAIN_COVERAGE_SNAPSHOT = ACADEMY_DOMAIN_COVERAGE.map((row) => ({
  domainId: row.domain.id,
  lessons: row.lessons.length,
  state: row.state,
}));

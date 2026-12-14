import {
  ACADEMY2_PROFILE_KEY,
  XP_AMOUNTS,
  emptyProfile,
  mergeProfiles,
  normaliseProfile,
  type Academy2Profile,
  type XpEvent,
} from "./academy2";
import { readLocalAcademyProgress, type AcademyProgressMap } from "./academy";

/**
 * Academy 2.0 device storage and migration from the original academy.
 *
 * The v1 record is never deleted. A learner who completed lessons before 2.0
 * keeps every completion, bookmark and best score; the migration awards a
 * one-time legacy XP event per completed lesson so the new level is not zero.
 */

export function readLocalProfile(now: Date = new Date()): Academy2Profile {
  if (typeof localStorage === "undefined") return emptyProfile(now);
  try {
    const raw = localStorage.getItem(ACADEMY2_PROFILE_KEY);
    if (!raw) return emptyProfile(now);
    return normaliseProfile(JSON.parse(raw) as unknown, now);
  } catch {
    return emptyProfile(now);
  }
}

export function writeLocalProfile(profile: Academy2Profile): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(ACADEMY2_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    /* Storage may be blocked; the open tab still works. */
  }
}

/** Import completions and bookmarks from `lifeline:academy:v1`. */
export function seedFromLegacy(
  profile: Academy2Profile,
  legacy: AcademyProgressMap = readLocalAcademyProgress(),
  now: Date = new Date(),
): Academy2Profile {
  let next = profile;
  let changed = false;
  const completions = { ...next.completions };
  const bookmarks = { ...next.bookmarks };
  const xpEvents = { ...next.xpEvents };
  let xp = next.xp;

  for (const record of Object.values(legacy)) {
    if (!record.lessonId) continue;
    const existing = completions[record.lessonId];
    if (record.completedAt) {
      if (!existing?.completedAt) {
        completions[record.lessonId] = {
          lessonId: record.lessonId,
          completedAt: record.completedAt,
          bestCorrect: record.bestCorrect,
          totalQuestions: record.totalQuestions,
          mastery: record.totalQuestions
            ? Math.round((record.bestCorrect / record.totalQuestions) * 100)
            : 0,
          attempts: Math.max(record.quizAttempts, existing?.attempts ?? 0),
          lastAttemptAt: record.completedAt,
        };
        changed = true;
      }
    } else if (existing) {
      completions[record.lessonId] = {
        ...existing,
        bestCorrect: Math.max(existing.bestCorrect, record.bestCorrect),
        totalQuestions: Math.max(existing.totalQuestions, record.totalQuestions),
        mastery: Math.max(
          existing.mastery,
          record.totalQuestions ? Math.round((record.bestCorrect / record.totalQuestions) * 100) : 0,
        ),
      };
      changed = true;
    }

    if (record.bookmarked) bookmarks[record.lessonId] = true;

    if (record.completedAt) {
      const key = `legacy:${record.lessonId}`;
      if (!xpEvents[key]) {
        const event: XpEvent = {
          at: record.completedAt,
          amount: XP_AMOUNTS.legacy,
          kind: "legacy",
        };
        xpEvents[key] = event;
        xp += event.amount;
        changed = true;
      }
    }
  }

  if (!changed) return next;
  next = {
    ...next,
    completions,
    bookmarks,
    xpEvents,
    xp,
    updatedAt: now.toISOString(),
  };
  return next;
}

/** Use the account record when it is meaningful, otherwise the device record. */
export function chooseProfile(local: Academy2Profile, remote: Academy2Profile | null): Academy2Profile {
  if (!remote) return local;
  if (remote.xp === 0 && Object.keys(remote.completions).length === 0) return local;
  if (local.xp === 0 && Object.keys(local.completions).length === 0) return remote;
  return mergeProfiles(remote, local);
}

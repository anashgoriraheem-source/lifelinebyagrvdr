import {
  ACADEMY_LESSONS,
  b,
  type Bi,
  type Lesson,
  type QuizAnswer,
  type QuizKind,
} from "@/data/academy";
import {
  ACADEMY2_PATH,
  ACADEMY2_PUBLISHED_UNITS,
  ACADEMY_CONTENT_VERSION,
  ACADEMY_WORLDS,
  lessonsForUnit,
  lessonsForWorld,
  nextPathLesson,
  stageById,
  unitForLesson,
  worldById,
  type PathLesson,
} from "@/data/academy/v2";
import { ACHIEVEMENTS } from "@/data/academy/v2/achievements";
import { missionsForDate, weeklyChallengeFor, type MissionTemplate } from "@/data/academy/v2/missions";
import {
  gradeQuestion,
  masteryPercent,
  masteryState,
  scoreAssessment,
  type AssessmentResult,
  type MasteryState,
} from "./academyAssessment";

/**
 * Academy 2.0 learning state.
 *
 * This module is pure: it never touches storage, the network or the clock
 * directly. Every function takes `now` and a time zone so the streak is
 * testable and correct across midnight, travel and daylight saving.
 *
 * XP is event-sourced. An event key can be awarded once, ever, which is what
 * prevents a repeated request, reload or double tap from farming XP. The
 * displayed total is the sum of those events; the stored `xp` is a cache that
 * `normaliseProfile` repairs if it ever disagrees.
 */

export type AcademyLang = "en" | "hi";

export type XpKind =
  | "lesson"
  | "quiz-pass"
  | "improvement"
  | "rapid-check"
  | "revision"
  | "daily-goal"
  | "unit"
  | "streak"
  | "achievement"
  | "mission"
  | "weekly"
  | "legacy";

export const XP_AMOUNTS: Record<XpKind, number> = {
  lesson: 25,
  "quiz-pass": 10,
  improvement: 10,
  "rapid-check": 2,
  revision: 4,
  "daily-goal": 15,
  unit: 50,
  streak: 25,
  achievement: 10,
  mission: 10,
  weekly: 40,
  legacy: 10,
};

export interface XpEvent {
  at: string;
  amount: number;
  kind: XpKind;
}

export interface LessonCompletion {
  lessonId: string;
  completedAt: string | null;
  bestCorrect: number;
  totalQuestions: number;
  mastery: number;
  attempts: number;
  lastAttemptAt: string;
}

export type AttemptSource = "lesson" | "revision" | "exam";

export interface AttemptRecord {
  lessonId: string;
  questionId: string;
  correct: boolean;
  at: string;
  kind: QuizKind;
  source: AttemptSource;
}

export interface RevisionItem {
  questionId: string;
  lessonId: string;
  dueAt: string;
  intervalDays: number;
  ease: number;
  lapses: number;
  lastReviewedAt: string | null;
}

/**
 * Revision rows are keyed by lesson *and* question. Every lesson numbers its
 * questions q1…qn, so a key of the question id alone would let one lesson's
 * answer overwrite another's in the same object and in the same database row.
 */
export function revisionKey(lessonId: string, questionId: string): string {
  return `${lessonId}:${questionId}`;
}

export interface StreakDay {
  xp: number;
  goalMet: boolean;
  /** True when a freeze was spent to keep this date alive. */
  frozen?: boolean;
}

export interface StreakState {
  current: number;
  longest: number;
  lastGoalDate: string | null;
  freezes: number;
  history: Record<string, StreakDay>;
}

export interface NotificationPreferences {
  enabled: boolean;
  /** 24-hour HH:MM in the learner's own time zone. */
  time: string;
  language: AcademyLang;
  daily: boolean;
  streak: boolean;
  weekly: boolean;
  milestones: boolean;
  newContent: boolean;
  timezone: string;
  /** Dedupe keys already delivered, mapped to the date they were sent. */
  sent: Record<string, string>;
}

export interface FinalExamRecord {
  passedAt: string;
  score: number;
  total: number;
  percent: number;
}

export interface Academy2Profile {
  version: 2;
  xp: number;
  xpEvents: Record<string, XpEvent>;
  dailyGoal: number;
  completions: Record<string, LessonCompletion>;
  attempts: AttemptRecord[];
  revision: Record<string, RevisionItem>;
  streak: StreakState;
  achievements: Record<string, string>;
  bookmarks: Record<string, boolean>;
  /** date key -> claimed daily mission ids */
  missions: Record<string, string[]>;
  /** week key -> claimed weekly challenge ids */
  weeklyClaimed: Record<string, string>;
  lastLessonId: string | null;
  finalExam: FinalExamRecord | null;
  notifications: NotificationPreferences;
  contentVersionSeen: string | null;
  createdAt: string;
  updatedAt: string;
}

export const ACADEMY2_PROFILE_KEY = "lifeline:academy2:v1";
export const DEFAULT_DAILY_GOAL = 30;
export const MIN_DAILY_GOAL = 10;
export const MAX_DAILY_GOAL = 120;

/* ------------------------------------------------------------------ */
/* Dates                                                               */
/* ------------------------------------------------------------------ */

/** The learner's calendar date as YYYY-MM-DD, in their own time zone. */
export function localDateKey(date: Date = new Date(), timeZone?: string): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);
    const year = parts.find((part) => part.type === "year")?.value;
    const month = parts.find((part) => part.type === "month")?.value;
    const day = parts.find((part) => part.type === "day")?.value;
    if (year && month && day) return `${year}-${month}-${day}`;
  } catch {
    /* Fall through to the local clock. */
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function currentTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

function parseDateKey(key: string): number {
  const [year, month, day] = key.split("-").map(Number);
  return Date.UTC(year, (month || 1) - 1, day || 1);
}

export function addDaysKey(key: string, delta: number): string {
  const next = new Date(parseDateKey(key) + delta * 86_400_000);
  return next.toISOString().slice(0, 10);
}

export function previousDateKey(key: string): string {
  return addDaysKey(key, -1);
}

export function isDateKeyToday(key: string, now: Date, timeZone?: string): boolean {
  return key === localDateKey(now, timeZone);
}

/** ISO week key, Monday-based, e.g. 2026-W50. */
export function isoWeekKey(date: Date = new Date(), timeZone?: string): string {
  const key = localDateKey(date, timeZone);
  const base = new Date(parseDateKey(key));
  const day = base.getUTCDay() || 7;
  base.setUTCDate(base.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(base.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((base.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${base.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

/* ------------------------------------------------------------------ */
/* Profile creation and validation                                     */
/* ------------------------------------------------------------------ */

export function defaultNotificationPreferences(timeZone = currentTimeZone()): NotificationPreferences {
  return {
    enabled: false,
    time: "20:00",
    language: "en",
    daily: true,
    streak: true,
    weekly: true,
    milestones: true,
    newContent: true,
    timezone: timeZone,
    sent: {},
  };
}

export function emptyProfile(now: Date = new Date(), timeZone = currentTimeZone()): Academy2Profile {
  const iso = now.toISOString();
  return {
    version: 2,
    xp: 0,
    xpEvents: {},
    dailyGoal: DEFAULT_DAILY_GOAL,
    completions: {},
    attempts: [],
    revision: {},
    streak: { current: 0, longest: 0, lastGoalDate: null, freezes: 2, history: {} },
    achievements: {},
    bookmarks: {},
    missions: {},
    weeklyClaimed: {},
    lastLessonId: null,
    finalExam: null,
    notifications: defaultNotificationPreferences(timeZone),
    contentVersionSeen: null,
    createdAt: iso,
    updatedAt: iso,
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const finite = (value: unknown, fallback = 0): number =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

function stringValue(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function normaliseCompletion(lessonId: string, raw: unknown): LessonCompletion | null {
  if (!isRecord(raw)) return null;
  const bestCorrect = Math.max(0, Math.round(finite(raw.bestCorrect)));
  const totalQuestions = Math.max(0, Math.round(finite(raw.totalQuestions)));
  return {
    lessonId,
    completedAt: typeof raw.completedAt === "string" ? raw.completedAt : null,
    bestCorrect: Math.min(bestCorrect, totalQuestions),
    totalQuestions,
    mastery: Math.max(0, Math.min(100, Math.round(finite(raw.mastery)))),
    attempts: Math.max(0, Math.round(finite(raw.attempts))),
    lastAttemptAt: stringValue(raw.lastAttemptAt, new Date(0).toISOString()),
  };
}

/**
 * Accepts anything read back from storage or the server and returns a usable
 * profile. Unknown fields are dropped; a corrupt record never crashes a page.
 */
export function normaliseProfile(raw: unknown, now: Date = new Date(), timeZone = currentTimeZone()): Academy2Profile {
  const base = emptyProfile(now, timeZone);
  if (!isRecord(raw)) return base;

  const xpEvents: Record<string, XpEvent> = {};
  if (isRecord(raw.xpEvents)) {
    for (const [key, value] of Object.entries(raw.xpEvents)) {
      if (!isRecord(value)) continue;
      const amount = Math.max(0, Math.round(finite(value.amount)));
      if (amount <= 0) continue;
      const kind = stringValue(value.kind, "legacy") as XpKind;
      xpEvents[key] = {
        at: stringValue(value.at, base.createdAt),
        amount,
        kind: kind in XP_AMOUNTS ? kind : "legacy",
      };
    }
  }
  let xp = Object.values(xpEvents).reduce((total, event) => total + event.amount, 0);
  const storedXp = Math.max(0, Math.round(finite(raw.xp)));
  if (xp === 0 && storedXp > 0) {
    // Older or hand-edited records kept only a total. Preserve it once.
    xpEvents["legacy:imported"] = { at: base.createdAt, amount: storedXp, kind: "legacy" };
    xp = storedXp;
  }

  const completions: Record<string, LessonCompletion> = {};
  if (isRecord(raw.completions)) {
    for (const [lessonId, value] of Object.entries(raw.completions)) {
      const completion = normaliseCompletion(lessonId, value);
      if (completion) completions[lessonId] = completion;
    }
  }

  const attempts: AttemptRecord[] = [];
  if (Array.isArray(raw.attempts)) {
    for (const value of raw.attempts) {
      if (!isRecord(value)) continue;
      const lessonId = stringValue(value.lessonId);
      const questionId = stringValue(value.questionId);
      if (!lessonId || !questionId) continue;
      const kind = stringValue(value.kind, "multiple-choice") as QuizKind;
      const source = stringValue(value.source, "lesson") as AttemptSource;
      attempts.push({
        lessonId,
        questionId,
        correct: value.correct === true,
        at: stringValue(value.at, base.createdAt),
        kind,
        source: source === "revision" || source === "exam" ? source : "lesson",
      });
    }
  }

  const revision: Record<string, RevisionItem> = {};
  if (isRecord(raw.revision)) {
    for (const [key, value] of Object.entries(raw.revision)) {
      if (!isRecord(value)) continue;
      const lessonId = stringValue(value.lessonId);
      if (!lessonId) continue;
      // Older records keyed by the bare question id; the record itself still
      // knows its lesson, so the composite key can always be rebuilt.
      const questionId = stringValue(
        value.questionId,
        key.includes(":") ? key.slice(key.lastIndexOf(":") + 1) : key,
      );
      if (!questionId) continue;
      revision[revisionKey(lessonId, questionId)] = {
        questionId,
        lessonId,
        dueAt: stringValue(value.dueAt, now.toISOString()),
        intervalDays: Math.max(0, finite(value.intervalDays)),
        ease: Math.min(3, Math.max(1.3, finite(value.ease, 2.5))),
        lapses: Math.max(0, Math.round(finite(value.lapses))),
        lastReviewedAt: typeof value.lastReviewedAt === "string" ? value.lastReviewedAt : null,
      };
    }
  }

  const streakRaw = isRecord(raw.streak) ? raw.streak : {};
  const history: Record<string, StreakDay> = {};
  if (isRecord(streakRaw.history)) {
    for (const [date, value] of Object.entries(streakRaw.history)) {
      if (!isRecord(value)) continue;
      history[date] = {
        xp: Math.max(0, Math.round(finite(value.xp))),
        goalMet: value.goalMet === true,
        ...(value.frozen === true ? { frozen: true } : {}),
      };
    }
  }

  const achievements: Record<string, string> = {};
  if (isRecord(raw.achievements)) {
    for (const [id, at] of Object.entries(raw.achievements)) {
      if (typeof at === "string") achievements[id] = at;
    }
  }

  const bookmarks: Record<string, boolean> = {};
  if (isRecord(raw.bookmarks)) {
    for (const [id, value] of Object.entries(raw.bookmarks)) if (value === true) bookmarks[id] = true;
  }

  const missions: Record<string, string[]> = {};
  if (isRecord(raw.missions)) {
    for (const [date, value] of Object.entries(raw.missions)) {
      if (Array.isArray(value)) missions[date] = value.filter((id): id is string => typeof id === "string");
    }
  }

  const weeklyClaimed: Record<string, string> = {};
  if (isRecord(raw.weeklyClaimed)) {
    for (const [week, id] of Object.entries(raw.weeklyClaimed)) {
      if (typeof id === "string") weeklyClaimed[week] = id;
    }
  }

  const notificationsRaw = isRecord(raw.notifications) ? raw.notifications : {};
  const sent: Record<string, string> = {};
  if (isRecord(notificationsRaw.sent)) {
    for (const [key, date] of Object.entries(notificationsRaw.sent)) {
      if (typeof date === "string") sent[key] = date;
    }
  }
  const notifications: NotificationPreferences = {
    enabled: notificationsRaw.enabled === true,
    time: /^\d{2}:\d{2}$/.test(stringValue(notificationsRaw.time)) ? stringValue(notificationsRaw.time) : "20:00",
    language: notificationsRaw.language === "hi" ? "hi" : "en",
    daily: notificationsRaw.daily !== false,
    streak: notificationsRaw.streak !== false,
    weekly: notificationsRaw.weekly !== false,
    milestones: notificationsRaw.milestones !== false,
    newContent: notificationsRaw.newContent !== false,
    timezone: stringValue(notificationsRaw.timezone, timeZone),
    sent,
  };

  const finalExamRaw = isRecord(raw.finalExam) ? raw.finalExam : null;
  const finalExam =
    finalExamRaw && typeof finalExamRaw.passedAt === "string"
      ? {
          passedAt: finalExamRaw.passedAt,
          score: Math.max(0, Math.round(finite(finalExamRaw.score))),
          total: Math.max(0, Math.round(finite(finalExamRaw.total))),
          percent: Math.max(0, Math.min(100, Math.round(finite(finalExamRaw.percent)))),
        }
      : null;

  return {
    version: 2,
    xp,
    xpEvents,
    dailyGoal: Math.min(MAX_DAILY_GOAL, Math.max(MIN_DAILY_GOAL, Math.round(finite(raw.dailyGoal, DEFAULT_DAILY_GOAL)))),
    completions,
    attempts: attempts.slice(-2_000),
    revision,
    streak: {
      current: Math.max(0, Math.round(finite(streakRaw.current))),
      longest: Math.max(0, Math.round(finite(streakRaw.longest))),
      lastGoalDate: typeof streakRaw.lastGoalDate === "string" ? streakRaw.lastGoalDate : null,
      freezes: Math.max(0, Math.min(5, Math.round(finite(streakRaw.freezes, 2)))),
      history,
    },
    achievements,
    bookmarks,
    missions,
    weeklyClaimed,
    lastLessonId: typeof raw.lastLessonId === "string" ? raw.lastLessonId : null,
    finalExam,
    notifications,
    contentVersionSeen: typeof raw.contentVersionSeen === "string" ? raw.contentVersionSeen : null,
    createdAt: stringValue(raw.createdAt, base.createdAt),
    updatedAt: stringValue(raw.updatedAt, base.updatedAt),
  };
}

/** Union two profiles (device and account) without losing either side's work. */
export function mergeProfiles(a: Academy2Profile, b: Academy2Profile): Academy2Profile {
  const base = a.xpEvents && Object.keys(a.xpEvents).length >= Object.keys(b.xpEvents).length ? a : b;
  const xpEvents: Record<string, XpEvent> = { ...b.xpEvents, ...a.xpEvents };
  const completions: Record<string, LessonCompletion> = { ...b.completions };
  for (const [id, completion] of Object.entries(a.completions)) {
    const other = completions[id];
    if (!other) {
      completions[id] = completion;
      continue;
    }
    completions[id] = {
      ...other,
      completedAt: other.completedAt ?? completion.completedAt,
      bestCorrect: Math.max(other.bestCorrect, completion.bestCorrect),
      totalQuestions: Math.max(other.totalQuestions, completion.totalQuestions),
      mastery: Math.max(other.mastery, completion.mastery),
      attempts: Math.max(other.attempts, completion.attempts),
      lastAttemptAt: other.lastAttemptAt > completion.lastAttemptAt ? other.lastAttemptAt : completion.lastAttemptAt,
    };
  }

  const attemptKeys = new Set<string>();
  const attempts: AttemptRecord[] = [];
  for (const attempt of [...b.attempts, ...a.attempts]) {
    const key = `${attempt.lessonId}:${attempt.questionId}:${attempt.at}:${attempt.source}`;
    if (attemptKeys.has(key)) continue;
    attemptKeys.add(key);
    attempts.push(attempt);
  }

  const revision: Record<string, RevisionItem> = { ...b.revision };
  for (const [questionId, item] of Object.entries(a.revision)) {
    const other = revision[questionId];
    revision[questionId] = !other
      ? item
      : (other.lastReviewedAt ?? "") > (item.lastReviewedAt ?? "")
        ? other
        : item;
  }

  const history: Record<string, StreakDay> = { ...b.streak.history };
  for (const [date, day] of Object.entries(a.streak.history)) {
    const other = history[date];
    history[date] = other
      ? { xp: Math.max(other.xp, day.xp), goalMet: other.goalMet || day.goalMet, ...(other.frozen || day.frozen ? { frozen: true } : {}) }
      : day;
  }

  return {
    ...base,
    xp: Object.values(xpEvents).reduce((total, event) => total + event.amount, 0),
    xpEvents,
    completions,
    attempts: attempts.slice(-2_000),
    revision,
    streak: {
      current: Math.max(a.streak.current, b.streak.current),
      longest: Math.max(a.streak.longest, b.streak.longest),
      lastGoalDate:
        (a.streak.lastGoalDate ?? "") > (b.streak.lastGoalDate ?? "")
          ? a.streak.lastGoalDate
          : b.streak.lastGoalDate,
      freezes: Math.max(a.streak.freezes, b.streak.freezes),
      history,
    },
    achievements: { ...b.achievements, ...a.achievements },
    bookmarks: { ...b.bookmarks, ...a.bookmarks },
    missions: { ...b.missions, ...a.missions },
    weeklyClaimed: { ...b.weeklyClaimed, ...a.weeklyClaimed },
    finalExam: a.finalExam ?? b.finalExam,
    contentVersionSeen: a.contentVersionSeen ?? b.contentVersionSeen,
    notifications: { ...b.notifications, ...(a.notifications.enabled ? a.notifications : b.notifications) },
    updatedAt: a.updatedAt > b.updatedAt ? a.updatedAt : b.updatedAt,
  };
}

/* ------------------------------------------------------------------ */
/* XP, levels and the daily goal                                       */
/* ------------------------------------------------------------------ */

export interface LevelInfo {
  level: number;
  minXp: number;
  title: Bi;
}

export const ACADEMY_LEVELS_XP: LevelInfo[] = [
  { level: 1, minXp: 0, title: b("First Steps", "पहला कदम") },
  { level: 2, minXp: 100, title: b("Curious Mind", "जिज्ञासु मन") },
  { level: 3, minXp: 250, title: b("Body Explorer", "शरीर अन्वेषक") },
  { level: 4, minXp: 500, title: b("Safety Aware", "सुरक्षा-सजग") },
  { level: 5, minXp: 900, title: b("Health Literate", "स्वास्थ्य-साक्षर") },
  { level: 6, minXp: 1_500, title: b("Practitioner", "अभ्यासकर्ता") },
  { level: 7, minXp: 2_400, title: b("Advanced Learner", "उन्नत शिक्षार्थी") },
  { level: 8, minXp: 3_600, title: b("Medical Scholar", "चिकित्सा विद्वान") },
];

export function levelForXp(xp: number): LevelInfo {
  return [...ACADEMY_LEVELS_XP].reverse().find((level) => xp >= level.minXp) ?? ACADEMY_LEVELS_XP[0];
}

export function nextLevelFor(xp: number): LevelInfo | undefined {
  return ACADEMY_LEVELS_XP.find((level) => level.minXp > xp);
}

export function xpIntoLevel(xp: number): number {
  const level = levelForXp(xp);
  return Math.max(0, xp - level.minXp);
}

export function levelSpan(xp: number): number {
  const next = nextLevelFor(xp);
  return next ? next.minXp - levelForXp(xp).minXp : Math.max(1, xp - levelForXp(xp).minXp);
}

export function totalXp(profile: Academy2Profile): number {
  return Object.values(profile.xpEvents).reduce((sum, event) => sum + event.amount, 0);
}

function withXpEvent(
  profile: Academy2Profile,
  kind: XpKind,
  key: string,
  now: Date,
  timeZone: string,
  amount: number,
): { profile: Academy2Profile; awarded: number } {
  if (profile.xpEvents[key]) return { profile, awarded: 0 };
  const at = now.toISOString();
  const date = localDateKey(now, timeZone);
  const day = profile.streak.history[date] ?? { xp: 0, goalMet: false };
  return {
    profile: {
      ...profile,
      xpEvents: { ...profile.xpEvents, [key]: { at, amount, kind } },
      xp: profile.xp + amount,
      streak: {
        ...profile.streak,
        history: { ...profile.streak.history, [date]: { ...day, xp: day.xp + amount } },
      },
    },
    awarded: amount,
  };
}

function evaluateDailyGoal(profile: Academy2Profile, now: Date, timeZone: string): Academy2Profile {
  const date = localDateKey(now, timeZone);
  const day = profile.streak.history[date];
  if (!day || day.xp < profile.dailyGoal || profile.streak.lastGoalDate === date) return profile;

  const continues = profile.streak.lastGoalDate === previousDateKey(date);
  const current = continues ? profile.streak.current + 1 : 1;
  const streak: StreakState = {
    ...profile.streak,
    current,
    longest: Math.max(profile.streak.longest, current),
    lastGoalDate: date,
    history: {
      ...profile.streak.history,
      [date]: { ...day, goalMet: true },
    },
  };
  let next: Academy2Profile = { ...profile, streak };
  next = withXpEvent(next, "daily-goal", `goal:${date}`, now, timeZone, XP_AMOUNTS["daily-goal"]).profile;

  if ([3, 7, 14, 30, 50, 100, 365].includes(current)) {
    next = withXpEvent(next, "streak", `streak:${current}`, now, timeZone, XP_AMOUNTS.streak).profile;
  }
  return next;
}

/** Add XP exactly once for an event key, then settle the daily goal and streak. */
export function awardXp(
  profile: Academy2Profile,
  kind: XpKind,
  key: string,
  now: Date = new Date(),
  timeZone = profile.notifications.timezone,
  amount = XP_AMOUNTS[kind],
): { profile: Academy2Profile; awarded: number } {
  const added = withXpEvent(profile, kind, key, now, timeZone || currentTimeZone(), amount);
  if (added.awarded === 0) return added;
  const settled = evaluateDailyGoal(added.profile, now, timeZone || currentTimeZone());
  return { profile: { ...settled, updatedAt: now.toISOString() }, awarded: added.awarded };
}

export function todayXp(profile: Academy2Profile, now: Date, timeZone?: string): number {
  return profile.streak.history[localDateKey(now, timeZone || profile.notifications.timezone)]?.xp ?? 0;
}

export function dailyGoalMet(profile: Academy2Profile, now: Date, timeZone?: string): boolean {
  return todayXp(profile, now, timeZone) >= profile.dailyGoal;
}

export function setDailyGoal(profile: Academy2Profile, goal: number, now: Date = new Date()): Academy2Profile {
  const dailyGoal = Math.min(MAX_DAILY_GOAL, Math.max(MIN_DAILY_GOAL, Math.round(goal)));
  return { ...profile, dailyGoal, updatedAt: now.toISOString() };
}

/** The streak the learner actually has right now. */
export function liveStreak(profile: Academy2Profile, now: Date, timeZone?: string): number {
  const date = localDateKey(now, timeZone || profile.notifications.timezone);
  const last = profile.streak.lastGoalDate;
  if (!last) return 0;
  if (last === date || last === previousDateKey(date)) return profile.streak.current;
  return 0;
}

export interface StreakDayView {
  date: string;
  xp: number;
  goalMet: boolean;
  frozen: boolean;
  isToday: boolean;
}

export function streakCalendar(
  profile: Academy2Profile,
  now: Date,
  days = 35,
  timeZone?: string,
): StreakDayView[] {
  const today = localDateKey(now, timeZone || profile.notifications.timezone);
  return Array.from({ length: days }, (_, index) => {
    const date = addDaysKey(today, index - (days - 1));
    const day = profile.streak.history[date];
    return {
      date,
      xp: day?.xp ?? 0,
      goalMet: day?.goalMet === true,
      frozen: day?.frozen === true,
      isToday: date === today,
    };
  });
}

/** A freeze can rescue exactly one missed day, once, and never rewrites XP. */
export function canUseFreeze(profile: Academy2Profile, now: Date, timeZone?: string): boolean {
  const today = localDateKey(now, timeZone || profile.notifications.timezone);
  const yesterday = previousDateKey(today);
  return (
    profile.streak.freezes > 0 &&
    profile.streak.lastGoalDate === addDaysKey(today, -2) &&
    !profile.streak.history[yesterday]?.goalMet
  );
}

export function useStreakFreeze(
  profile: Academy2Profile,
  now: Date = new Date(),
  timeZone = profile.notifications.timezone,
): Academy2Profile {
  if (!canUseFreeze(profile, now, timeZone)) return profile;
  const today = localDateKey(now, timeZone || currentTimeZone());
  const yesterday = previousDateKey(today);
  return {
    ...profile,
    streak: {
      ...profile.streak,
      freezes: profile.streak.freezes - 1,
      lastGoalDate: yesterday,
      history: {
        ...profile.streak.history,
        [yesterday]: { xp: 0, goalMet: true, frozen: true },
      },
    },
    updatedAt: now.toISOString(),
  };
}

/* ------------------------------------------------------------------ */
/* Assessment, completion and revision                                 */
/* ------------------------------------------------------------------ */

export interface AssessmentOutcome {
  profile: Academy2Profile;
  result: AssessmentResult;
  firstCompletion: boolean;
  improved: boolean;
  newAchievements: string[];
  xpAwarded: number;
}

function appendAttempts(
  profile: Academy2Profile,
  lesson: Lesson,
  result: AssessmentResult,
  now: Date,
  source: AttemptSource,
): Academy2Profile {
  const at = now.toISOString();
  const fresh: AttemptRecord[] = result.results
    .filter((row) => row.correct !== null)
    .map((row) => ({
      lessonId: lesson.id,
      questionId: row.question.id,
      correct: row.correct === true,
      at,
      kind: row.question.kind,
      source,
    }));
  return { ...profile, attempts: [...profile.attempts, ...fresh].slice(-2_000) };
}

function scheduleRevision(
  profile: Academy2Profile,
  lesson: Lesson,
  result: AssessmentResult,
  now: Date,
): Academy2Profile {
  const revision = { ...profile.revision };
  for (const row of result.results) {
    if (row.correct === null) continue;
    const question = row.question;
    const key = revisionKey(lesson.id, question.id);
    const existing = revision[key];
    if (row.correct === false) {
      revision[key] = {
        questionId: question.id,
        lessonId: lesson.id,
        dueAt: new Date(now.getTime() + 10 * 60_000).toISOString(),
        intervalDays: 0,
        ease: Math.max(1.3, (existing?.ease ?? 2.5) - 0.2),
        lapses: (existing?.lapses ?? 0) + 1,
        lastReviewedAt: now.toISOString(),
      };
    } else if (existing) {
      const intervalDays = existing.intervalDays < 1 ? 1 : Math.min(90, Math.round(existing.intervalDays * existing.ease));
      revision[key] = {
        ...existing,
        intervalDays,
        ease: Math.min(3, existing.ease + 0.05),
        dueAt: new Date(now.getTime() + intervalDays * 86_400_000).toISOString(),
        lastReviewedAt: now.toISOString(),
      };
    }
  }
  return { ...profile, revision };
}

export function applyAssessment(
  profile: Academy2Profile,
  lesson: Lesson,
  answers: Record<string, QuizAnswer | undefined>,
  now: Date = new Date(),
  timeZone = profile.notifications.timezone,
): AssessmentOutcome {
  const tz = timeZone || currentTimeZone();
  const result = scoreAssessment(lesson, answers);
  const previous = profile.completions[lesson.id];
  const firstCompletion = result.passed && !previous?.completedAt;
  const at = now.toISOString();

  let next: Academy2Profile = {
    ...profile,
    completions: {
      ...profile.completions,
      [lesson.id]: {
        lessonId: lesson.id,
        completedAt: previous?.completedAt ?? (result.passed ? at : null),
        bestCorrect: Math.max(previous?.bestCorrect ?? 0, result.correct),
        totalQuestions: Math.max(previous?.totalQuestions ?? 0, result.total),
        mastery: Math.max(previous?.mastery ?? 0, result.percent),
        attempts: (previous?.attempts ?? 0) + 1,
        lastAttemptAt: at,
      },
    },
    lastLessonId: lesson.id,
  };

  next = appendAttempts(next, lesson, result, now, "lesson");
  next = scheduleRevision(next, lesson, result, now);

  let xpAwarded = 0;
  if (firstCompletion) {
    const awarded = awardXp(next, "lesson", `lesson:${lesson.id}`, now, tz, XP_AMOUNTS.lesson);
    next = awarded.profile;
    xpAwarded += awarded.awarded;
    const pass = awardXp(next, "quiz-pass", `quiz:${lesson.id}`, now, tz, XP_AMOUNTS["quiz-pass"]);
    next = pass.profile;
    xpAwarded += pass.awarded;
  } else if (previous && result.percent >= previous.mastery + 10) {
    const improved = awardXp(
      next,
      "improvement",
      `improve:${lesson.id}:${result.percent}`,
      now,
      tz,
      XP_AMOUNTS.improvement,
    );
    next = improved.profile;
    xpAwarded += improved.awarded;
  }

  // Unit reward, once.
  const unit = unitForLesson(lesson.id);
  if (unit) {
    const completed = new Set(
      Object.values(next.completions)
        .filter((completion) => completion.completedAt)
        .map((completion) => completion.lessonId),
    );
    const allDone = lessonsForUnit(unit).every((unitLesson) => completed.has(unitLesson.id));
    if (allDone) {
      const rewarded = awardXp(next, "unit", `unit:${unit.id}`, now, tz, XP_AMOUNTS.unit);
      next = rewarded.profile;
      xpAwarded += rewarded.awarded;
    }
  }

  const achievementResult = evaluateAchievements(next, now, tz);
  next = achievementResult.profile;
  xpAwarded += achievementResult.awarded;

  return {
    profile: { ...next, updatedAt: at },
    result,
    firstCompletion,
    improved: Boolean(previous && result.percent > previous.mastery),
    newAchievements: achievementResult.newIds,
    xpAwarded,
  };
}

/**
 * Replace a completion's numbers with the server's own grading of the same
 * answers. The local engine and the server share `scoreAssessment`, so this is
 * usually a no-op; it exists so a forged client score cannot survive a sync.
 */
export function reconcileCompletion(
  profile: Academy2Profile,
  lessonId: string,
  grade: { correct: number; total: number; percent: number; passed: boolean },
  now: Date = new Date(),
): Academy2Profile {
  const previous = profile.completions[lessonId];
  const at = now.toISOString();
  const bestCorrect = Math.max(previous?.bestCorrect ?? 0, grade.correct);
  const totalQuestions = Math.max(previous?.totalQuestions ?? 0, grade.total);
  const mastery = Math.max(previous?.mastery ?? 0, grade.percent);
  const completedAt = previous?.completedAt ?? (grade.passed ? at : null);
  if (
    previous &&
    previous.bestCorrect === bestCorrect &&
    previous.totalQuestions === totalQuestions &&
    previous.mastery === mastery &&
    previous.completedAt === completedAt
  ) {
    return profile;
  }
  return {
    ...profile,
    completions: {
      ...profile.completions,
      [lessonId]: {
        lessonId,
        completedAt,
        bestCorrect,
        totalQuestions,
        mastery,
        attempts: previous?.attempts ?? 1,
        lastAttemptAt: at,
      },
    },
    updatedAt: at,
  };
}

export interface ReviewOutcome {
  profile: Academy2Profile;
  correct: boolean;
  xpAwarded: number;
  newAchievements: string[];
}

/** Grade and schedule one spaced-repetition answer. */
export function reviewQuestion(
  profile: Academy2Profile,
  lesson: Lesson,
  questionId: string,
  answer: QuizAnswer | undefined,
  now: Date = new Date(),
  timeZone = profile.notifications.timezone,
): ReviewOutcome {
  const tz = timeZone || currentTimeZone();
  const question = lesson.quiz.find((row) => row.id === questionId);
  if (!question) return { profile, correct: false, xpAwarded: 0, newAchievements: [] };
  const grade = gradeQuestion(question, answer);
  const correct = grade.correct === true;
  const key = revisionKey(lesson.id, questionId);
  const existing = profile.revision[key];
  const revision = { ...profile.revision };

  if (correct) {
    if (existing) {
      const intervalDays = existing.intervalDays < 1 ? 1 : Math.min(90, Math.round(existing.intervalDays * existing.ease));
      revision[key] = {
        ...existing,
        intervalDays,
        ease: Math.min(3, existing.ease + 0.05),
        dueAt: new Date(now.getTime() + intervalDays * 86_400_000).toISOString(),
        lastReviewedAt: now.toISOString(),
      };
    }
  } else {
    revision[key] = {
      questionId,
      lessonId: lesson.id,
      dueAt: new Date(now.getTime() + 10 * 60_000).toISOString(),
      intervalDays: 0,
      ease: Math.max(1.3, (existing?.ease ?? 2.5) - 0.2),
      lapses: (existing?.lapses ?? 0) + 1,
      lastReviewedAt: now.toISOString(),
    };
  }

  let next: Academy2Profile = {
    ...profile,
    revision,
    attempts: [
      ...profile.attempts,
      {
        lessonId: lesson.id,
        questionId,
        correct,
        at: now.toISOString(),
        kind: question.kind,
        source: "revision" as const,
      },
    ].slice(-2_000),
  };

  let xpAwarded = 0;
  if (correct && existing) {
    const date = localDateKey(now, tz);
    const awarded = awardXp(next, "revision", `rev:${key}:${date}`, now, tz, XP_AMOUNTS.revision);
    next = awarded.profile;
    xpAwarded = awarded.awarded;
  }

  const achievementResult = evaluateAchievements(next, now, tz);
  return {
    profile: { ...achievementResult.profile, updatedAt: now.toISOString() },
    correct,
    xpAwarded: xpAwarded + achievementResult.awarded,
    newAchievements: achievementResult.newIds,
  };
}

export function dueRevisionItems(profile: Academy2Profile, now: Date = new Date()): RevisionItem[] {
  return Object.values(profile.revision)
    .filter((item) => new Date(item.dueAt).getTime() <= now.getTime())
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt) || b.lapses - a.lapses);
}

export function toggleBookmark(profile: Academy2Profile, lessonId: string, bookmarked: boolean): Academy2Profile {
  const bookmarks = { ...profile.bookmarks };
  if (bookmarked) bookmarks[lessonId] = true;
  else delete bookmarks[lessonId];
  return { ...profile, bookmarks };
}

/* ------------------------------------------------------------------ */
/* Achievements                                                        */
/* ------------------------------------------------------------------ */

function completedIds(profile: Academy2Profile): Set<string> {
  return new Set(
    Object.values(profile.completions)
      .filter((completion) => completion.completedAt)
      .map((completion) => completion.lessonId),
  );
}

function allLessonsComplete(profile: Academy2Profile, lessons: Lesson[]): boolean {
  if (lessons.length === 0) return false;
  const completed = completedIds(profile);
  return lessons.every((lesson) => completed.has(lesson.id));
}

function achievementRuleMet(profile: Academy2Profile, id: string): boolean {
  const completed = completedIds(profile);
  const body = lessonsForWorld("body");
  const firstAid = lessonsForWorld("first-aid");
  const diseases = lessonsForWorld("common-diseases");
  const advanced = ACADEMY_WORLDS.filter((world) => world.stage === "advanced").flatMap((world) =>
    lessonsForWorld(world.id),
  );
  switch (id) {
    case "first-steps":
      return completed.size >= 1;
    case "anatomy-explorer":
      return allLessonsComplete(profile, body);
    case "first-aid-awareness":
      return allLessonsComplete(profile, firstAid);
    case "knowledge-seeker":
      return completed.size >= 25;
    case "consistency-champion":
      return profile.streak.longest >= 7;
    case "medical-scholar":
      return allLessonsComplete(profile, advanced);
    case "heart-guardian":
      return ["blood-pressure", "heart-attack-angina", "cardiac-arrest"].every((lessonId) =>
        completed.has(lessonId),
      );
    case "disease-detective":
      return allLessonsComplete(profile, diseases);
    case "lifeline-scholar":
      return allLessonsComplete(profile, ACADEMY_LESSONS) && Boolean(profile.finalExam);
    default:
      return false;
  }
}

export function evaluateAchievements(
  profile: Academy2Profile,
  now: Date = new Date(),
  timeZone = profile.notifications.timezone,
): { profile: Academy2Profile; newIds: string[]; awarded: number } {
  const tz = timeZone || currentTimeZone();
  let next = profile;
  const newIds: string[] = [];
  let awarded = 0;
  for (const achievement of ACHIEVEMENTS) {
    if (next.achievements[achievement.id]) continue;
    if (!achievementRuleMet(next, achievement.id)) continue;
    next = {
      ...next,
      achievements: { ...next.achievements, [achievement.id]: now.toISOString() },
    };
    const xp = withXpEvent(next, "achievement", `achievement:${achievement.id}`, now, tz, XP_AMOUNTS.achievement);
    next = xp.profile;
    awarded += xp.awarded;
    newIds.push(achievement.id);
  }
  return { profile: next, newIds, awarded };
}

/* ------------------------------------------------------------------ */
/* Missions and weekly challenges                                      */
/* ------------------------------------------------------------------ */

function dayMetrics(profile: Academy2Profile, date: string, timeZone: string) {
  const completedToday = Object.values(profile.completions).filter(
    (completion) =>
      completion.completedAt && localDateKey(new Date(completion.completedAt), timeZone) === date,
  ).length;
  const attemptsToday = profile.attempts.filter(
    (attempt) => localDateKey(new Date(attempt.at), timeZone) === date,
  );
  return {
    lessons: completedToday,
    questions: attemptsToday.filter((attempt) => attempt.source !== "revision").length,
    revision: attemptsToday.filter((attempt) => attempt.source === "revision").length,
    xp: profile.streak.history[date]?.xp ?? 0,
  };
}

export function missionProgress(
  profile: Academy2Profile,
  mission: MissionTemplate,
  now: Date,
  timeZone = profile.notifications.timezone,
): number {
  const tz = timeZone || currentTimeZone();
  return dayMetrics(profile, localDateKey(now, tz), tz)[mission.metric];
}

export interface MissionView extends MissionTemplate {
  progress: number;
  complete: boolean;
  claimed: boolean;
}

export function dailyMissionViews(
  profile: Academy2Profile,
  now: Date,
  timeZone = profile.notifications.timezone,
): MissionView[] {
  const tz = timeZone || currentTimeZone();
  const date = localDateKey(now, tz);
  const claimed = profile.missions[date] ?? [];
  return missionsForDate(date).map((mission) => {
    const progress = missionProgress(profile, mission, now, tz);
    return {
      ...mission,
      progress,
      complete: progress >= mission.target,
      claimed: claimed.includes(mission.id),
    };
  });
}

export function claimDailyMission(
  profile: Academy2Profile,
  missionId: string,
  now: Date = new Date(),
  timeZone = profile.notifications.timezone,
): { profile: Academy2Profile; awarded: number } {
  const tz = timeZone || currentTimeZone();
  const date = localDateKey(now, tz);
  const mission = dailyMissionViews(profile, now, tz).find((row) => row.id === missionId);
  if (!mission || !mission.complete || mission.claimed) return { profile, awarded: 0 };
  const claimed = [...(profile.missions[date] ?? []), mission.id];
  let next: Academy2Profile = { ...profile, missions: { ...profile.missions, [date]: claimed } };
  const awarded = awardXp(next, "mission", `mission:${date}:${mission.id}`, now, tz, mission.xp);
  next = awarded.profile;
  const achievements = evaluateAchievements(next, now, tz);
  return { profile: achievements.profile, awarded: awarded.awarded };
}

export interface WeeklyChallengeView extends MissionTemplate {
  progress: number;
  complete: boolean;
  claimed: boolean;
  weekKey: string;
}

export function weeklyChallengeView(
  profile: Academy2Profile,
  now: Date,
  timeZone = profile.notifications.timezone,
): WeeklyChallengeView {
  const tz = timeZone || currentTimeZone();
  const weekKey = isoWeekKey(now, tz);
  const challenge = weeklyChallengeFor(weekKey);
  let progress = 0;
  for (let index = 0; index < 7; index += 1) {
    const date = addDaysKey(localDateKey(now, tz), -index);
    const metrics = dayMetrics(profile, date, tz);
    progress += metrics[challenge.metric];
  }
  return {
    ...challenge,
    progress,
    complete: progress >= challenge.target,
    claimed: profile.weeklyClaimed[weekKey] === challenge.id,
    weekKey,
  };
}

export function claimWeeklyChallenge(
  profile: Academy2Profile,
  now: Date = new Date(),
  timeZone = profile.notifications.timezone,
): { profile: Academy2Profile; awarded: number } {
  const tz = timeZone || currentTimeZone();
  const view = weeklyChallengeView(profile, now, tz);
  if (!view.complete || view.claimed) return { profile, awarded: 0 };
  let next: Academy2Profile = {
    ...profile,
    weeklyClaimed: { ...profile.weeklyClaimed, [view.weekKey]: view.id },
  };
  const awarded = awardXp(next, "weekly", `weekly:${view.weekKey}:${view.id}`, now, tz, view.xp);
  next = awarded.profile;
  const achievements = evaluateAchievements(next, now, tz);
  return { profile: achievements.profile, awarded: awarded.awarded };
}

/* ------------------------------------------------------------------ */
/* Final examination                                                   */
/* ------------------------------------------------------------------ */

export const FINAL_EXAM_PASS_PERCENT = 80;
export const FINAL_EXAM_PROGRESS_GATE = 0.8;

export function finalExamRequirement(profile: Academy2Profile): {
  required: number;
  completed: number;
  unlocked: boolean;
  percent: number;
} {
  const completed = completedIds(profile).size;
  const required = Math.ceil(ACADEMY_LESSONS.length * FINAL_EXAM_PROGRESS_GATE);
  return {
    required,
    completed,
    unlocked: completed >= required,
    percent: Math.round((completed / Math.max(1, ACADEMY_LESSONS.length)) * 100),
  };
}

export function recordFinalExam(
  profile: Academy2Profile,
  score: number,
  total: number,
  now: Date = new Date(),
  timeZone = profile.notifications.timezone,
): { profile: Academy2Profile; passed: boolean; percent: number; newAchievements: string[] } {
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;
  const passed = percent >= FINAL_EXAM_PASS_PERCENT && finalExamRequirement(profile).unlocked;
  let next = profile;
  if (passed) {
    next = {
      ...next,
      finalExam: { passedAt: now.toISOString(), score, total, percent },
    };
  }
  const achievements = evaluateAchievements(next, now, timeZone);
  return { profile: achievements.profile, passed, percent, newAchievements: achievements.newIds };
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

export interface LessonView {
  lesson: Lesson;
  completion?: LessonCompletion;
  completed: boolean;
  mastered: boolean;
  mastery: MasteryState;
}

export function lessonView(profile: Academy2Profile, lesson: Lesson): LessonView {
  const completion = profile.completions[lesson.id];
  const percent = completion?.mastery ?? 0;
  const completed = Boolean(completion?.completedAt);
  return {
    lesson,
    completion,
    completed,
    mastered: percent >= 90 && completed,
    mastery: masteryState(percent, completed),
  };
}

export interface WeakArea {
  lesson: Lesson;
  reason: "low-score" | "recent-mistakes" | "not-revised";
  detail: Bi;
}

export function weakAreas(profile: Academy2Profile, now: Date = new Date(), limit = 4): WeakArea[] {
  const completed = completedIds(profile);
  const recent = profile.attempts.filter(
    (attempt) => attempt.correct === false && now.getTime() - new Date(attempt.at).getTime() <= 14 * 86_400_000,
  );
  const mistakeCount = new Map<string, number>();
  for (const attempt of recent) {
    mistakeCount.set(attempt.lessonId, (mistakeCount.get(attempt.lessonId) ?? 0) + 1);
  }
  const rows: WeakArea[] = [];
  for (const lesson of ACADEMY_LESSONS) {
    if (!completed.has(lesson.id)) continue;
    const completion = profile.completions[lesson.id];
    const mistakes = mistakeCount.get(lesson.id) ?? 0;
    const overdue = Object.values(profile.revision).some(
      (item) => item.lessonId === lesson.id && new Date(item.dueAt).getTime() <= now.getTime(),
    );
    if ((completion?.mastery ?? 0) < 75) {
      rows.push({
        lesson,
        reason: "low-score",
        detail: b(
          `Your best score is ${completion?.mastery ?? 0}%. A short revision would help.`,
          `आपका सर्वोत्तम अंक ${completion?.mastery ?? 0}% है। थोड़ा दोहराव मदद करेगा।`,
        ),
      });
    } else if (mistakes >= 2) {
      rows.push({
        lesson,
        reason: "recent-mistakes",
        detail: b(
          `${mistakes} recent mistakes in this topic.`,
          `इस विषय में हाल में ${mistakes} गलतियाँ।`,
        ),
      });
    } else if (overdue) {
      rows.push({
        lesson,
        reason: "not-revised",
        detail: b("Revision is due for this topic.", "इस विषय का दोहराव बाकी है।"),
      });
    }
  }
  return rows.sort((a, b) => (a.reason === "low-score" ? -1 : 1) - (b.reason === "low-score" ? -1 : 1)).slice(0, limit);
}

export interface Academy2Dashboard {
  xp: number;
  level: LevelInfo;
  nextLevel?: LevelInfo;
  xpIntoLevel: number;
  levelSpan: number;
  streak: number;
  longestStreak: number;
  dailyGoal: number;
  todayXp: number;
  goalMet: boolean;
  goalPercent: number;
  canFreeze: boolean;
  overall: {
    lessons: number;
    completed: number;
    percent: number;
    units: number;
    unitsCompleted: number;
    worlds: number;
    worldsStarted: number;
    worldsCompleted: number;
  };
  masteryAverage: number;
  assessment: { correct: number; total: number; percent: number };
  achievements: typeof ACHIEVEMENTS;
  recommended?: PathLesson;
  revisionDue: number;
  weak: WeakArea[];
  week: StreakDayView[];
  missions: MissionView[];
  weekly: WeeklyChallengeView;
  finalExam: ReturnType<typeof finalExamRequirement>;
  contentVersion: string;
}

export function buildDashboard(
  profile: Academy2Profile,
  now: Date = new Date(),
  timeZone = profile.notifications.timezone,
): Academy2Dashboard {
  const tz = timeZone || currentTimeZone();
  const completed = completedIds(profile);
  const lessons = ACADEMY_LESSONS;
  const completedLessons = lessons.filter((lesson) => completed.has(lesson.id));
  const masteryValues = completedLessons
    .map((lesson) => profile.completions[lesson.id]?.mastery ?? 0)
    .filter((value) => value > 0);
  const assessmentCorrect = completedLessons.reduce(
    (sum, lesson) => sum + (profile.completions[lesson.id]?.bestCorrect ?? 0),
    0,
  );
  const assessmentTotal = completedLessons.reduce(
    (sum, lesson) => sum + (profile.completions[lesson.id]?.totalQuestions ?? 0),
    0,
  );
  const unitsCompleted = ACADEMY2_PUBLISHED_UNITS.filter((unit) =>
    lessonsForUnit(unit).every((lesson) => completed.has(lesson.id)),
  ).length;
  const worldsStarted = ACADEMY_WORLDS.filter((world) =>
    lessonsForWorld(world.id).some((lesson) => completed.has(lesson.id)),
  ).length;
  const worldsCompleted = ACADEMY_WORLDS.filter((world) => {
    const worldLessons = lessonsForWorld(world.id);
    return worldLessons.length > 0 && worldLessons.every((lesson) => completed.has(lesson.id));
  }).length;
  const xp = totalXp(profile);
  const level = levelForXp(xp);
  const today = todayXp(profile, now, tz);
  const masteredIds = new Set(
    completedLessons
      .filter((lesson) => (profile.completions[lesson.id]?.mastery ?? 0) >= 90)
      .map((lesson) => lesson.id),
  );

  return {
    xp,
    level,
    nextLevel: nextLevelFor(xp),
    xpIntoLevel: xpIntoLevel(xp),
    levelSpan: levelSpan(xp),
    streak: liveStreak(profile, now, tz),
    longestStreak: profile.streak.longest,
    dailyGoal: profile.dailyGoal,
    todayXp: today,
    goalMet: today >= profile.dailyGoal,
    goalPercent: Math.min(100, Math.round((today / Math.max(1, profile.dailyGoal)) * 100)),
    canFreeze: canUseFreeze(profile, now, tz),
    overall: {
      lessons: lessons.length,
      completed: completedLessons.length,
      percent: lessons.length ? Math.round((completedLessons.length / lessons.length) * 100) : 0,
      units: ACADEMY2_PUBLISHED_UNITS.length,
      unitsCompleted,
      worlds: ACADEMY_WORLDS.length,
      worldsStarted,
      worldsCompleted,
    },
    masteryAverage: masteryValues.length
      ? Math.round(masteryValues.reduce((sum, value) => sum + value, 0) / masteryValues.length)
      : 0,
    assessment: {
      correct: assessmentCorrect,
      total: assessmentTotal,
      percent: assessmentTotal ? Math.round((assessmentCorrect / assessmentTotal) * 100) : 0,
    },
    achievements: ACHIEVEMENTS.filter((achievement) => profile.achievements[achievement.id]),
    recommended: nextPathLesson(completed, masteredIds),
    revisionDue: dueRevisionItems(profile, now).length,
    weak: weakAreas(profile, now),
    week: streakCalendar(profile, now, 7, tz),
    missions: dailyMissionViews(profile, now, tz),
    weekly: weeklyChallengeView(profile, now, tz),
    finalExam: finalExamRequirement(profile),
    contentVersion: ACADEMY_CONTENT_VERSION,
  };
}

/** The next lesson after a completed one, if it is on the unlocked path. */
export function continueAfter(profile: Academy2Profile, lessonId: string): PathLesson | undefined {
  const completed = completedIds(profile);
  const index = ACADEMY2_PATH.findIndex((item) => item.lesson.id === lessonId);
  for (let cursor = index + 1; cursor < ACADEMY2_PATH.length; cursor += 1) {
    const item = ACADEMY2_PATH[cursor];
    if (!unitUnlocked(item.unit.id, completed)) break;
    return item;
  }
  return undefined;
}

function unitUnlocked(unitId: string, completed: Set<string>): boolean {
  const index = ACADEMY2_PUBLISHED_UNITS.findIndex((unit) => unit.id === unitId);
  if (index <= 0) return true;
  const previous = ACADEMY2_PUBLISHED_UNITS[index - 1];
  const lessons = lessonsForUnit(previous);
  const done = lessons.filter((lesson) => completed.has(lesson.id)).length;
  return lessons.length > 0 && done / lessons.length >= 0.6;
}

export function completionFor(profile: Academy2Profile, lessonId: string): LessonCompletion | undefined {
  return profile.completions[lessonId];
}

export function stageTitle(stageId: string | undefined, lang: AcademyLang): string {
  const stage = stageById(stageId);
  return stage ? stage.title[lang] : "";
}

export function worldTitle(worldId: string | undefined, lang: AcademyLang): string {
  const world = worldById(worldId);
  return world ? world.title[lang] : "";
}

export { masteryLabel, masteryPercent, masteryState, scoreAssessment } from "./academyAssessment";

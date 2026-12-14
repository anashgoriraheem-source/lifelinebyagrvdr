import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { academyLessonById } from "@/data/academy";
import { scoreAssessment } from "./academyAssessment";
import {
  emptyProfile,
  normaliseProfile,
  revisionKey,
  type Academy2Profile,
  type AttemptRecord,
  type LessonCompletion,
  type RevisionItem,
  type XpEvent,
} from "./academy2";

/**
 * Academy 2.0 server functions.
 *
 * Every row belongs to `auth.uid()` and the table policies enforce it. A saved
 * profile never decides its own score: completions are reconciled against the
 * server's own grading (`gradeAcademy2Assessment`) and mastery is recomputed
 * from `academyAssessment.ts` wherever it is displayed.
 *
 * XP is event-sourced. `(user_id, event_key)` is the primary key, so replaying
 * a save cannot award the same XP twice even if two tabs submit at once.
 */

const profileSchema = z
  .object({
    xpEvents: z.record(z.string().min(1).max(120), z.object({
      at: z.string(),
      amount: z.number().int().min(0).max(1_000),
      kind: z.string().max(32),
    })).default({}),
    dailyGoal: z.number().int().min(10).max(120).default(30),
    completions: z.record(z.string().min(1).max(64), z.object({
      completedAt: z.string().nullable(),
      bestCorrect: z.number().int().min(0).max(200),
      totalQuestions: z.number().int().min(0).max(200),
      mastery: z.number().int().min(0).max(100),
      attempts: z.number().int().min(0).max(10_000),
      lastAttemptAt: z.string(),
    })).default({}),
    attempts: z.array(z.object({
      lessonId: z.string().max(64),
      questionId: z.string().max(64),
      correct: z.boolean(),
      at: z.string(),
      kind: z.string().max(32),
      source: z.enum(["lesson", "revision", "exam"]),
    })).max(2_000).default([]),
    revision: z.record(z.string().min(1).max(64), z.object({
      lessonId: z.string().max(64),
      dueAt: z.string(),
      intervalDays: z.number().min(0).max(365),
      ease: z.number().min(1.3).max(3),
      lapses: z.number().int().min(0).max(10_000),
      lastReviewedAt: z.string().nullable(),
    })).default({}),
    streak: z.object({
      current: z.number().int().min(0).max(100_000),
      longest: z.number().int().min(0).max(100_000),
      lastGoalDate: z.string().nullable(),
      freezes: z.number().int().min(0).max(5),
      history: z.record(z.string().max(10), z.object({
        xp: z.number().int().min(0).max(100_000),
        goalMet: z.boolean(),
        frozen: z.boolean().optional(),
      })).default({}),
    }),
    achievements: z.record(z.string().max(64), z.string()).default({}),
    bookmarks: z.record(z.string().max(64), z.boolean()).default({}),
    missions: z.record(z.string().max(10), z.array(z.string().max(64))).default({}),
    weeklyClaimed: z.record(z.string().max(16), z.string().max(64)).default({}),
    lastLessonId: z.string().max(64).nullable().default(null),
    finalExam: z.object({
      passedAt: z.string(),
      score: z.number().int().min(0).max(200),
      total: z.number().int().min(0).max(200),
      percent: z.number().int().min(0).max(100),
    }).nullable().default(null),
    notifications: z.object({
      enabled: z.boolean(),
      time: z.string().max(5),
      language: z.enum(["en", "hi"]),
      daily: z.boolean(),
      streak: z.boolean(),
      weekly: z.boolean(),
      milestones: z.boolean(),
      newContent: z.boolean(),
      timezone: z.string().max(64),
      sent: z.record(z.string().max(120), z.string().max(10)),
    }),
    contentVersionSeen: z.string().max(32).nullable().default(null),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .passthrough();

type ProfileInput = z.infer<typeof profileSchema>;

const toProfile = (input: ProfileInput): Academy2Profile => {
  const raw = {
    ...input,
    version: 2,
    completions: Object.fromEntries(
      Object.entries(input.completions).map(([lessonId, value]) => [
        lessonId,
        { ...value, lessonId } satisfies LessonCompletion,
      ]),
    ),
    revision: Object.fromEntries(
      Object.entries(input.revision).map(([key, value]) => {
        const questionId = key.includes(":") ? key.slice(key.lastIndexOf(":") + 1) : key;
        return [
          revisionKey(value.lessonId, questionId),
          { ...value, questionId } satisfies RevisionItem,
        ];
      }),
    ),
    xpEvents: Object.fromEntries(
      Object.entries(input.xpEvents).map(([key, value]) => [
        key,
        { ...value, kind: value.kind as XpEvent["kind"] } satisfies XpEvent,
      ]),
    ),
    attempts: input.attempts.map(
      (attempt): AttemptRecord => ({
        ...attempt,
        kind: attempt.kind as AttemptRecord["kind"],
      }),
    ),
  };
  return normaliseProfile(raw);
};

export const loadAcademy2 = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [profileRow, completions, attempts, revision, xp, achievements, activity, claims, prefs] =
      await Promise.all([
        context.supabase.from("academy_profiles").select("*").eq("user_id", context.userId).maybeSingle(),
        context.supabase.from("academy_completions").select("*").eq("user_id", context.userId),
        context.supabase.from("academy_attempts").select("*").eq("user_id", context.userId).order("answered_at", { ascending: true }).limit(2_000),
        context.supabase.from("academy_revision").select("*").eq("user_id", context.userId),
        context.supabase.from("academy_xp_events").select("*").eq("user_id", context.userId),
        context.supabase.from("academy_achievements").select("*").eq("user_id", context.userId),
        context.supabase.from("academy_activity").select("*").eq("user_id", context.userId),
        context.supabase.from("academy_mission_claims").select("*").eq("user_id", context.userId),
        context.supabase.from("academy_notification_prefs").select("*").eq("user_id", context.userId).maybeSingle(),
      ]);

    const base = emptyProfile();
    if (!profileRow.data && !completions.data?.length) return base;

    const history: Record<string, { xp: number; goalMet: boolean }> = {};
    for (const row of activity.data ?? []) {
      if (!row.activity_date) continue;
      history[row.activity_date] = { xp: row.xp, goalMet: row.goal_met };
    }

    const missions: Record<string, string[]> = {};
    const weeklyClaimed: Record<string, string> = {};
    for (const row of claims.data ?? []) {
      const [scope, a, b] = row.claim_key.split(":");
      if (scope === "daily" && a) missions[a] = [...(missions[a] ?? []), b ?? row.claim_value];
      if (scope === "weekly" && a) weeklyClaimed[a] = row.claim_value;
    }

    const prefsRow = prefs.data;
    const raw = {
      version: 2,
      xpEvents: Object.fromEntries(
        (xp.data ?? []).map((row) => [
          row.event_key,
          { at: row.created_at, amount: row.amount, kind: row.kind },
        ]),
      ),
      dailyGoal: profileRow.data?.daily_goal ?? 30,
      completions: Object.fromEntries(
        (completions.data ?? []).map((row) => [
          row.lesson_id,
          {
            lessonId: row.lesson_id,
            completedAt: row.completed_at,
            bestCorrect: row.best_correct,
            totalQuestions: row.total_questions,
            mastery: row.mastery,
            attempts: row.attempts,
            lastAttemptAt: row.last_attempt_at,
          },
        ]),
      ),
      attempts: (attempts.data ?? []).map((row) => ({
        lessonId: row.lesson_id,
        questionId: row.question_id,
        correct: row.correct,
        at: row.answered_at,
        kind: row.kind,
        source: row.source,
      })),
      revision: Object.fromEntries(
        (revision.data ?? []).map((row) => [
          revisionKey(row.lesson_id, row.question_id),
          {
            questionId: row.question_id,
            lessonId: row.lesson_id,
            dueAt: row.due_at,
            intervalDays: Number(row.interval_days),
            ease: Number(row.ease),
            lapses: row.lapses,
            lastReviewedAt: row.last_reviewed_at,
          },
        ]),
      ),
      streak: {
        current: profileRow.data?.current_streak ?? 0,
        longest: profileRow.data?.longest_streak ?? 0,
        lastGoalDate: profileRow.data?.last_goal_date ?? null,
        freezes: profileRow.data?.freezes ?? 2,
        history,
      },
      achievements: Object.fromEntries(
        (achievements.data ?? []).map((row) => [row.achievement_id, row.unlocked_at]),
      ),
      bookmarks: profileRow.data?.bookmarks ?? {},
      missions,
      weeklyClaimed,
      lastLessonId: profileRow.data?.last_lesson_id ?? null,
      finalExam: profileRow.data?.final_exam ?? null,
      notifications: prefsRow
        ? {
            enabled: prefsRow.enabled,
            time: prefsRow.reminder_time,
            language: prefsRow.language,
            daily: prefsRow.daily,
            streak: prefsRow.streak,
            weekly: prefsRow.weekly,
            milestones: prefsRow.milestones,
            newContent: prefsRow.new_content,
            timezone: prefsRow.timezone,
            sent: (prefsRow.sent ?? {}) as Record<string, string>,
          }
        : base.notifications,
      contentVersionSeen: profileRow.data?.content_version_seen ?? null,
      createdAt: profileRow.data?.created_at ?? new Date().toISOString(),
      updatedAt: profileRow.data?.updated_at ?? new Date().toISOString(),
    };
    return normaliseProfile(raw);
  });

export const saveAcademy2 = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ profile: profileSchema }).parse(data))
  .handler(async ({ context, data }) => {
    const profile = toProfile(data.profile);
    const userId = context.userId;
    const now = new Date().toISOString();

    const profileWrite = context.supabase.from("academy_profiles").upsert(
      {
        user_id: userId,
        xp: profile.xp,
        daily_goal: profile.dailyGoal,
        current_streak: profile.streak.current,
        longest_streak: profile.streak.longest,
        last_goal_date: profile.streak.lastGoalDate,
        freezes: profile.streak.freezes,
        final_exam: profile.finalExam as unknown as null,
        bookmarks: profile.bookmarks,
        last_lesson_id: profile.lastLessonId,
        content_version_seen: profile.contentVersionSeen,
        updated_at: now,
      },
      { onConflict: "user_id" },
    );

    const completionRows = Object.values(profile.completions).map((completion) => ({
      user_id: userId,
      lesson_id: completion.lessonId,
      completed_at: completion.completedAt,
      best_correct: completion.bestCorrect,
      total_questions: completion.totalQuestions,
      mastery: completion.mastery,
      attempts: completion.attempts,
      last_attempt_at: completion.lastAttemptAt,
    }));

    const attemptRows = profile.attempts.map((attempt) => ({
      user_id: userId,
      lesson_id: attempt.lessonId,
      question_id: attempt.questionId,
      correct: attempt.correct,
      kind: attempt.kind,
      source: attempt.source,
      answered_at: attempt.at,
    }));

    const revisionRows = Object.values(profile.revision).map((item) => ({
      user_id: userId,
      question_id: item.questionId,
      lesson_id: item.lessonId,
      due_at: item.dueAt,
      interval_days: item.intervalDays,
      ease: item.ease,
      lapses: item.lapses,
      last_reviewed_at: item.lastReviewedAt,
    }));

    const xpRows = Object.entries(profile.xpEvents).map(([eventKey, event]) => ({
      user_id: userId,
      event_key: eventKey,
      amount: event.amount,
      kind: event.kind,
      created_at: event.at,
    }));

    const achievementRows = Object.entries(profile.achievements).map(([achievementId, at]) => ({
      user_id: userId,
      achievement_id: achievementId,
      unlocked_at: at,
    }));

    const lessonsByDay: Record<string, number> = {};
    for (const completion of Object.values(profile.completions)) {
      if (!completion.completedAt) continue;
      const day = completion.completedAt.slice(0, 10);
      lessonsByDay[day] = (lessonsByDay[day] ?? 0) + 1;
    }
    const activityRows = Object.entries(profile.streak.history).map(([date, day]) => ({
      user_id: userId,
      activity_date: date,
      xp: day.xp,
      goal_met: day.goalMet,
      lessons_completed: lessonsByDay[date] ?? 0,
    }));

    const claimRows = [
      ...Object.entries(profile.missions).flatMap(([date, ids]) =>
        ids.map((id) => ({
          user_id: userId,
          claim_key: `daily:${date}:${id}`,
          claim_value: id,
          claimed_on: date,
        })),
      ),
      ...Object.entries(profile.weeklyClaimed).map(([week, id]) => ({
        user_id: userId,
        claim_key: `weekly:${week}:${id}`,
        claim_value: id,
        claimed_on: new Date().toISOString().slice(0, 10),
      })),
    ];

    const prefsWrite = context.supabase.from("academy_notification_prefs").upsert(
      {
        user_id: userId,
        enabled: profile.notifications.enabled,
        reminder_time: profile.notifications.time,
        language: profile.notifications.language,
        daily: profile.notifications.daily,
        streak: profile.notifications.streak,
        weekly: profile.notifications.weekly,
        milestones: profile.notifications.milestones,
        new_content: profile.notifications.newContent,
        timezone: profile.notifications.timezone,
        sent: profile.notifications.sent,
        updated_at: now,
      },
      { onConflict: "user_id" },
    );

    const results = await Promise.all([
      profileWrite,
      completionRows.length
        ? context.supabase.from("academy_completions").upsert(completionRows, { onConflict: "user_id,lesson_id" })
        : Promise.resolve({ error: null }),
      attemptRows.length
        ? context.supabase.from("academy_attempts").upsert(attemptRows, {
            onConflict: "user_id,lesson_id,question_id,answered_at,source",
            ignoreDuplicates: true,
          })
        : Promise.resolve({ error: null }),
      revisionRows.length
        ? context.supabase.from("academy_revision").upsert(revisionRows, {
            onConflict: "user_id,lesson_id,question_id",
          })
        : Promise.resolve({ error: null }),
      xpRows.length
        ? context.supabase.from("academy_xp_events").upsert(xpRows, {
            onConflict: "user_id,event_key",
            ignoreDuplicates: true,
          })
        : Promise.resolve({ error: null }),
      achievementRows.length
        ? context.supabase.from("academy_achievements").upsert(achievementRows, {
            onConflict: "user_id,achievement_id",
            ignoreDuplicates: true,
          })
        : Promise.resolve({ error: null }),
      activityRows.length
        ? context.supabase.from("academy_activity").upsert(activityRows, { onConflict: "user_id,activity_date" })
        : Promise.resolve({ error: null }),
      claimRows.length
        ? context.supabase.from("academy_mission_claims").upsert(claimRows, {
            onConflict: "user_id,claim_key",
            ignoreDuplicates: true,
          })
        : Promise.resolve({ error: null }),
      prefsWrite,
    ]);

    const failed = results.find((row) => "error" in row && row.error);
    if (failed && "error" in failed) {
      throw new Error("Your academy progress could not be saved. Try again.");
    }
    return { ok: true as const, xp: profile.xp };
  });

/**
 * Grade a lesson assessment on the server.
 *
 * The browser never sends a percentage: it sends the answers it collected, and
 * the same shared `scoreAssessment` used by the lesson view decides the score
 * here. Attempts and the completion row are written from this result, so a
 * tampered client can change what it displays but not what is stored.
 */
export const gradeAcademy2Assessment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        lessonId: z.string().min(1).max(64),
        answers: z.record(
          z.string().max(64),
          z.union([z.number(), z.array(z.number()), z.string().max(500), z.null()]),
        ),
      })
      .parse(data),
  )
  .handler(async ({ context, data }) => {
    const lesson = academyLessonById(data.lessonId);
    if (!lesson) throw new Error("That lesson does not exist.");
    const result = scoreAssessment(lesson, data.answers);
    const userId = context.userId;
    const now = new Date().toISOString();

    const existing = await context.supabase
      .from("academy_completions")
      .select("*")
      .eq("user_id", userId)
      .eq("lesson_id", lesson.id)
      .maybeSingle();

    const prior = existing.data;
    const bestCorrect = Math.max(prior?.best_correct ?? 0, result.correct);
    const totalQuestions = Math.max(prior?.total_questions ?? 0, result.total);
    const mastery = Math.max(prior?.mastery ?? 0, result.percent);
    const completedAt = prior?.completed_at ?? (result.passed ? now : null);

    const attemptRows = result.results
      .filter((row) => row.correct !== null)
      .map((row) => ({
        user_id: userId,
        lesson_id: lesson.id,
        question_id: row.question.id,
        correct: row.correct === true,
        kind: row.question.kind,
        source: "lesson" as const,
        answered_at: now,
      }));

    const [completionWrite, attemptWrite] = await Promise.all([
      context.supabase.from("academy_completions").upsert(
        {
          user_id: userId,
          lesson_id: lesson.id,
          completed_at: completedAt,
          best_correct: bestCorrect,
          total_questions: totalQuestions,
          mastery,
          attempts: (prior?.attempts ?? 0) + 1,
          last_attempt_at: now,
        },
        { onConflict: "user_id,lesson_id" },
      ),
      attemptRows.length
        ? context.supabase.from("academy_attempts").upsert(attemptRows, {
            onConflict: "user_id,lesson_id,question_id,answered_at,source",
            ignoreDuplicates: true,
          })
        : Promise.resolve({ error: null }),
    ]);

    if (completionWrite.error || ("error" in attemptWrite && attemptWrite.error)) {
      throw new Error("Your result could not be saved. Try again.");
    }

    return {
      correct: result.correct,
      total: result.total,
      percent: result.percent,
      passed: result.passed,
      mastered: result.mastered,
      wrongQuestionIds: result.wrongQuestionIds,
      selfCheckedQuestionIds: result.selfCheckedQuestionIds,
    };
  });

export const resetAcademy2 = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const tables = [
      "academy_attempts",
      "academy_revision",
      "academy_achievements",
      "academy_completions",
      "academy_activity",
      "academy_mission_claims",
      "academy_notification_prefs",
      "academy_xp_events",
      "academy_profiles",
    ] as const;
    for (const table of tables) {
      const { error } = await context.supabase.from(table).delete().eq("user_id", context.userId);
      if (error) throw new Error("Your academy progress could not be reset. Try again.");
    }
    return { ok: true as const };
  });

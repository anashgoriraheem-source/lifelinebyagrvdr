import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { academyLessonById } from "@/data/academy";
import { scoreQuiz, type AcademyRecord } from "./academy";

/**
 * Academy progress server functions.
 *
 * Every call requires the signed-in person; the table policy limits reads and
 * writes to `auth.uid()`. A signed-out learner's progress stays in this browser
 * only (see `src/lib/academy.ts`). The quiz score is computed here from the
 * submitted answers so a client cannot claim a score it did not earn.
 */

type Row = {
  lesson_id: string;
  completed_at: string | null;
  best_correct: number;
  total_questions: number;
  quiz_attempts: number;
  bookmarked: boolean;
  last_question_index: number;
  last_viewed_at: string;
};

const toRecord = (row: Row): AcademyRecord => ({
  lessonId: row.lesson_id,
  viewedAt: row.last_viewed_at,
  completedAt: row.completed_at,
  bestCorrect: row.best_correct,
  totalQuestions: row.total_questions,
  quizAttempts: row.quiz_attempts,
  bookmarked: row.bookmarked,
  lastQuestionIndex: row.last_question_index,
});

const COLUMNS =
  "lesson_id,completed_at,best_correct,total_questions,quiz_attempts,bookmarked,last_question_index,last_viewed_at";

const lessonIdSchema = z.string().min(3).max(64);

export const listAcademyProgress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("academy_progress")
      .select(COLUMNS)
      .eq("user_id", context.userId);
    if (error) throw new Error("Your academy progress could not be loaded. Try again.");
    const progress: Record<string, AcademyRecord> = {};
    for (const row of data ?? []) progress[row.lesson_id] = toRecord(row as Row);
    return progress;
  });

export const recordAcademyView = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ lessonId: lessonIdSchema }).parse(data))
  .handler(async ({ context, data }) => {
    const lesson = academyLessonById(data.lessonId);
    if (!lesson) throw new Error("That lesson is not in this version of the app.");
    const { data: existing, error: readError } = await context.supabase
      .from("academy_progress")
      .select(COLUMNS)
      .eq("user_id", context.userId)
      .eq("lesson_id", data.lessonId)
      .maybeSingle();
    if (readError) throw new Error("That visit was not saved. Try again.");
    const { data: row, error } = await context.supabase
      .from("academy_progress")
      .upsert(
        {
          user_id: context.userId,
          lesson_id: data.lessonId,
          completed_at: existing?.completed_at ?? null,
          best_correct: existing?.best_correct ?? 0,
          total_questions: existing?.total_questions ?? 0,
          quiz_attempts: existing?.quiz_attempts ?? 0,
          bookmarked: existing?.bookmarked ?? false,
          last_question_index: existing?.last_question_index ?? 0,
          last_viewed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,lesson_id" },
      )
      .select(COLUMNS)
      .single();
    if (error || !row) throw new Error("That visit was not saved. Try again.");
    return toRecord(row as Row);
  });

export const saveAcademyQuiz = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        lessonId: lessonIdSchema,
        answers: z.record(z.string().min(1).max(8), z.number().int().min(0).max(10).nullable()),
        lastQuestionIndex: z.number().int().min(0).max(20).default(0),
      })
      .parse(data),
  )
  .handler(async ({ context, data }) => {
    const lesson = academyLessonById(data.lessonId);
    if (!lesson) throw new Error("That lesson is not in this version of the app.");
    const { correct, total } = scoreQuiz(lesson, data.answers);
    const { data: existing, error: readError } = await context.supabase
      .from("academy_progress")
      .select(COLUMNS)
      .eq("user_id", context.userId)
      .eq("lesson_id", data.lessonId)
      .maybeSingle();
    if (readError) throw new Error("That quiz result was not saved. Try again.");

    const bestCorrect = Math.max(existing?.best_correct ?? 0, correct);
    const totalQuestions = Math.max(existing?.total_questions ?? 0, total);
    const passed = total > 0 && correct >= Math.ceil(total * 0.75);
    const completedAt = existing?.completed_at ?? (passed ? new Date().toISOString() : null);

    const { data: row, error } = await context.supabase
      .from("academy_progress")
      .upsert(
        {
          user_id: context.userId,
          lesson_id: data.lessonId,
          completed_at: completedAt,
          best_correct: bestCorrect,
          total_questions: totalQuestions,
          quiz_attempts: (existing?.quiz_attempts ?? 0) + 1,
          bookmarked: existing?.bookmarked ?? false,
          last_question_index: data.lastQuestionIndex,
          last_viewed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,lesson_id" },
      )
      .select(COLUMNS)
      .single();
    if (error || !row) throw new Error("That quiz result was not saved. Try again.");
    return toRecord(row as Row);
  });

export const setAcademyBookmark = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ lessonId: lessonIdSchema, bookmarked: z.boolean() }).parse(data),
  )
  .handler(async ({ context, data }) => {
    const lesson = academyLessonById(data.lessonId);
    if (!lesson) throw new Error("That lesson is not in this version of the app.");
    const { data: existing, error: readError } = await context.supabase
      .from("academy_progress")
      .select(COLUMNS)
      .eq("user_id", context.userId)
      .eq("lesson_id", data.lessonId)
      .maybeSingle();
    if (readError) throw new Error("That bookmark was not saved. Try again.");
    const { data: row, error } = await context.supabase
      .from("academy_progress")
      .upsert(
        {
          user_id: context.userId,
          lesson_id: data.lessonId,
          completed_at: existing?.completed_at ?? null,
          best_correct: existing?.best_correct ?? 0,
          total_questions: existing?.total_questions ?? 0,
          quiz_attempts: existing?.quiz_attempts ?? 0,
          bookmarked: data.bookmarked,
          last_question_index: existing?.last_question_index ?? 0,
          last_viewed_at: existing?.last_viewed_at ?? new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,lesson_id" },
      )
      .select(COLUMNS)
      .single();
    if (error || !row) throw new Error("That bookmark was not saved. Try again.");
    return toRecord(row as Row);
  });

export const resetAcademyProgress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { error } = await context.supabase
      .from("academy_progress")
      .delete()
      .eq("user_id", context.userId);
    if (error) throw new Error("Your academy progress could not be reset. Try again.");
    return { ok: true as const };
  });

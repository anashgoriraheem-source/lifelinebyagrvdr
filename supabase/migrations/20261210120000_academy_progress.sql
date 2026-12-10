/*
# Academy progress (private to one signed-in learner)

1. New Tables
- `academy_progress`: one row per learner and lesson. It stores whether the
  lesson is complete, the best automatically graded quiz score, the number of
  automatically graded questions, the attempt count, a bookmark flag, the last
  question index for resume, and when the lesson was last viewed.
  No free text, no answers, no patient information and no clinical data.

2. Security
- Row level security is enabled and the only policy is owner-only for ALL
  commands (`user_id = auth.uid()`). `anon` has no grant and no policy.
- `user_id` defaults to `auth.uid()`, so a row can only be written for the
  signed-in person.
- A signed-out learner's progress is kept in their browser only and never
  uploaded.

3. Modified Functions
- `clear_my_safety_data()` also deletes the signed-in person's academy
  progress, so "delete my data" removes it with the rest.

4. Important Notes
- This migration seeds no progress. Nothing here represents certification,
  competence or clinical training, and no lesson has been clinically reviewed.
*/

CREATE TABLE IF NOT EXISTS public.academy_progress (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id text NOT NULL CHECK (char_length(lesson_id) BETWEEN 3 AND 64),
  completed_at timestamptz,
  best_correct integer NOT NULL DEFAULT 0 CHECK (best_correct >= 0),
  total_questions integer NOT NULL DEFAULT 0 CHECK (total_questions BETWEEN 0 AND 20),
  quiz_attempts integer NOT NULL DEFAULT 0 CHECK (quiz_attempts >= 0),
  bookmarked boolean NOT NULL DEFAULT false,
  last_question_index integer NOT NULL DEFAULT 0 CHECK (last_question_index >= 0),
  last_viewed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id),
  CONSTRAINT academy_progress_correct_within_total CHECK (best_correct <= total_questions)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_progress TO authenticated;
GRANT ALL ON public.academy_progress TO service_role;
ALTER TABLE public.academy_progress ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "own academy progress" ON public.academy_progress;
CREATE POLICY "own academy progress" ON public.academy_progress FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.clear_my_safety_data() RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  DELETE FROM public.academy_progress WHERE user_id = auth.uid();
  DELETE FROM public.practice_progress WHERE user_id = auth.uid();
  DELETE FROM public.care_events WHERE user_id = auth.uid();
  DELETE FROM public.alert_events WHERE user_id = auth.uid();
  DELETE FROM public.safety_preferences WHERE user_id = auth.uid();
  DELETE FROM public.contacts WHERE user_id=auth.uid();
  DELETE FROM public.incidents WHERE user_id=auth.uid();
  DELETE FROM public.profiles WHERE id=auth.uid();
END $$;
REVOKE ALL ON FUNCTION public.clear_my_safety_data() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.clear_my_safety_data() TO authenticated;

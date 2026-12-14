/*
# Lifeline Academy 2.0 learning state

1. New tables (all private to one signed-in learner)
- `academy_profiles`: XP total, daily goal, streak counters, freezes, final exam,
  bookmarks, last lesson and the content version the learner has seen.
- `academy_completions`: best score and mastery per lesson.
- `academy_attempts`: one row per automatically graded question answer. No free
  text, no patient information, no answers typed by the learner.
- `academy_revision`: spaced-repetition schedule per lesson question.
- `academy_xp_events`: the event-sourced XP ledger. `(user_id, event_key)` is
  unique, so replaying a request cannot award the same XP twice.
- `academy_achievements`: badges unlocked and when.
- `academy_activity`: one row per calendar day with XP and goal completion.
- `academy_mission_claims`: daily mission and weekly challenge claims.
- `academy_notification_prefs`: reminder time, language, channel toggles,
  time zone and the dedupe keys already delivered.

2. Security
- RLS is enabled on every table and the only policy is owner-only
  (`user_id = auth.uid()`). `anon` receives no grant.
- `user_id` defaults to `auth.uid()`, so a row can only be created for the
  signed-in person.
- The original `academy_progress` table is left untouched, so old progress and
  old clients keep working.

3. Deletion
- `clear_my_safety_data()` also removes every academy 2.0 row, so "Delete my
  data" remains one action.

4. Important notes
- This is educational progress only. Nothing here is a clinical record, a
  certificate issued by a clinician, or evidence of professional competence.
- The migration is idempotent: it runs again on every compose start.
*/

CREATE TABLE IF NOT EXISTS public.academy_profiles (
  user_id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  xp integer NOT NULL DEFAULT 0 CHECK (xp >= 0),
  daily_goal integer NOT NULL DEFAULT 30 CHECK (daily_goal BETWEEN 10 AND 120),
  current_streak integer NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
  longest_streak integer NOT NULL DEFAULT 0 CHECK (longest_streak >= 0),
  last_goal_date date,
  freezes integer NOT NULL DEFAULT 2 CHECK (freezes BETWEEN 0 AND 5),
  final_exam jsonb,
  bookmarks jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_lesson_id text,
  content_version_seen text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.academy_completions (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id text NOT NULL CHECK (char_length(lesson_id) BETWEEN 3 AND 64),
  completed_at timestamptz,
  best_correct integer NOT NULL DEFAULT 0 CHECK (best_correct >= 0),
  total_questions integer NOT NULL DEFAULT 0 CHECK (total_questions BETWEEN 0 AND 200),
  mastery integer NOT NULL DEFAULT 0 CHECK (mastery BETWEEN 0 AND 100),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  last_attempt_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id),
  CONSTRAINT academy2_correct_within_total CHECK (best_correct <= total_questions)
);

CREATE TABLE IF NOT EXISTS public.academy_attempts (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id text NOT NULL CHECK (char_length(lesson_id) BETWEEN 3 AND 64),
  question_id text NOT NULL CHECK (char_length(question_id) BETWEEN 1 AND 64),
  correct boolean NOT NULL,
  kind text NOT NULL,
  source text NOT NULL DEFAULT 'lesson' CHECK (source IN ('lesson', 'revision', 'exam')),
  answered_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, lesson_id, question_id, answered_at, source)
);

CREATE INDEX IF NOT EXISTS academy_attempts_user_time_idx
  ON public.academy_attempts (user_id, answered_at DESC);

CREATE TABLE IF NOT EXISTS public.academy_revision (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id text NOT NULL CHECK (char_length(question_id) BETWEEN 1 AND 64),
  lesson_id text NOT NULL,
  due_at timestamptz NOT NULL,
  interval_days numeric NOT NULL DEFAULT 0 CHECK (interval_days >= 0),
  ease numeric NOT NULL DEFAULT 2.5 CHECK (ease BETWEEN 1.3 AND 3),
  lapses integer NOT NULL DEFAULT 0 CHECK (lapses >= 0),
  last_reviewed_at timestamptz,
  PRIMARY KEY (user_id, lesson_id, question_id)
);

-- Every lesson numbers its questions q1..qn, so revision rows must be keyed by
-- lesson and question together. Repairs an earlier table created with
-- (user_id, question_id) only; safe to re-run.
ALTER TABLE public.academy_revision DROP CONSTRAINT IF EXISTS academy_revision_pkey;
ALTER TABLE public.academy_revision
  ADD CONSTRAINT academy_revision_pkey PRIMARY KEY (user_id, lesson_id, question_id);

CREATE INDEX IF NOT EXISTS academy_revision_due_idx
  ON public.academy_revision (user_id, due_at);

CREATE TABLE IF NOT EXISTS public.academy_xp_events (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  event_key text NOT NULL CHECK (char_length(event_key) BETWEEN 1 AND 120),
  amount integer NOT NULL CHECK (amount > 0),
  kind text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, event_key)
);

CREATE TABLE IF NOT EXISTS public.academy_achievements (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id text NOT NULL,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, achievement_id)
);

CREATE TABLE IF NOT EXISTS public.academy_activity (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_date date NOT NULL,
  xp integer NOT NULL DEFAULT 0 CHECK (xp >= 0),
  goal_met boolean NOT NULL DEFAULT false,
  lessons_completed integer NOT NULL DEFAULT 0 CHECK (lessons_completed >= 0),
  PRIMARY KEY (user_id, activity_date)
);

CREATE TABLE IF NOT EXISTS public.academy_mission_claims (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  claim_key text NOT NULL CHECK (char_length(claim_key) BETWEEN 1 AND 120),
  claim_value text NOT NULL,
  claimed_on date NOT NULL DEFAULT CURRENT_DATE,
  PRIMARY KEY (user_id, claim_key)
);

CREATE TABLE IF NOT EXISTS public.academy_notification_prefs (
  user_id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT false,
  reminder_time text NOT NULL DEFAULT '20:00',
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'hi')),
  daily boolean NOT NULL DEFAULT true,
  streak boolean NOT NULL DEFAULT true,
  weekly boolean NOT NULL DEFAULT true,
  milestones boolean NOT NULL DEFAULT true,
  new_content boolean NOT NULL DEFAULT true,
  timezone text NOT NULL DEFAULT 'UTC',
  sent jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_completions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_attempts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_revision TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_xp_events TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_achievements TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_activity TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_mission_claims TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_notification_prefs TO authenticated;
GRANT ALL ON public.academy_profiles TO service_role;
GRANT ALL ON public.academy_completions TO service_role;
GRANT ALL ON public.academy_attempts TO service_role;
GRANT ALL ON public.academy_revision TO service_role;
GRANT ALL ON public.academy_xp_events TO service_role;
GRANT ALL ON public.academy_achievements TO service_role;
GRANT ALL ON public.academy_activity TO service_role;
GRANT ALL ON public.academy_mission_claims TO service_role;
GRANT ALL ON public.academy_notification_prefs TO service_role;

ALTER TABLE public.academy_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_revision ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_xp_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_mission_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_notification_prefs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "own academy profile" ON public.academy_profiles;
CREATE POLICY "own academy profile" ON public.academy_profiles FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "own academy completions" ON public.academy_completions;
CREATE POLICY "own academy completions" ON public.academy_completions FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "own academy attempts" ON public.academy_attempts;
CREATE POLICY "own academy attempts" ON public.academy_attempts FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "own academy revision" ON public.academy_revision;
CREATE POLICY "own academy revision" ON public.academy_revision FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "own academy xp" ON public.academy_xp_events;
CREATE POLICY "own academy xp" ON public.academy_xp_events FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "own academy achievements" ON public.academy_achievements;
CREATE POLICY "own academy achievements" ON public.academy_achievements FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "own academy activity" ON public.academy_activity;
CREATE POLICY "own academy activity" ON public.academy_activity FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "own academy mission claims" ON public.academy_mission_claims;
CREATE POLICY "own academy mission claims" ON public.academy_mission_claims FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "own academy notification prefs" ON public.academy_notification_prefs;
CREATE POLICY "own academy notification prefs" ON public.academy_notification_prefs FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.clear_my_safety_data() RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  DELETE FROM public.academy_attempts WHERE user_id = auth.uid();
  DELETE FROM public.academy_revision WHERE user_id = auth.uid();
  DELETE FROM public.academy_achievements WHERE user_id = auth.uid();
  DELETE FROM public.academy_completions WHERE user_id = auth.uid();
  DELETE FROM public.academy_activity WHERE user_id = auth.uid();
  DELETE FROM public.academy_mission_claims WHERE user_id = auth.uid();
  DELETE FROM public.academy_notification_prefs WHERE user_id = auth.uid();
  DELETE FROM public.academy_xp_events WHERE user_id = auth.uid();
  DELETE FROM public.academy_profiles WHERE user_id = auth.uid();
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

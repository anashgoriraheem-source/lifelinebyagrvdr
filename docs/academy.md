# Medical Literacy Academy (`/academy`)

The Academy is Lifeline's structured teaching surface. It is part of the
**learning** mode (gold/black `.ll-learn` shell), it never shares a screen with
Emergency mode, and it cannot start an SOS, send an alert or place a call.

It exists to explain the body, common conditions, emergencies, tests and
prevention in plain English and plain Hindi, with the sources it was written
from. It is **not** a diagnostic tool and **no lesson has been clinically
reviewed**.

## Content model

All content lives in `src/data/academy/`:

| file | holds |
| --- | --- |
| `types.ts` | `Bi`, `b()`, `Lesson`, `QuizQuestion`, `ModuleCoverage`, `AcademyReview` |
| `levels.ts` | the fixed syllabus: 7 levels, 29 modules, bilingual titles, descriptions, audience and planned topics |
| `lessons/foundations.ts` | `body-organisation`, `vital-signs`, `blood-pressure` |
| `lessons/cardio-neuro.ts` | `heart-attack-angina`, `stroke`, `asthma` |
| `lessons/common-conditions.ts` | `diabetes-hypoglycaemia`, `seizures`, `sepsis`, `dengue-malaria-fever` |
| `lessons/first-aid.ts` | `cpr-choking`, `severe-bleeding-burns` |
| `lessons/poisoning-child.ts` | `poisoning`, `child-fever` |
| `lessons/mental-tests.ts` | `depression-anxiety`, `medical-tests` |
| `lessons/medicines-myths.ts` | `medication-safety`, `health-myths` |
| `lessons/practical-response.ts` | `scene-safety-calling`, `supporting-distress` |
| `lessons/disaster-preparedness.ts` | `flood-water-safety`, `fire-smoke-safety`, `household-disaster-preparedness` |
| `lessons/advanced-literacy.ts` | `ethics-consent` |
| `index.ts` | assembly, lookups, coverage/inventory, `academyContentIssues()` |

A lesson has fourteen parts, and the route renders all of them in order:
objectives, plain explanation, medical explanation, symptoms (common, less
common, serious, emergency), investigation, treatment overview, prevention,
what to do, what to avoid, a real-life scenario, terminology, key takeaways, an
assessment and sources.

`ACADEMY_REVIEW` sets `status: "awaiting-clinical-review"`, `reviewedOn: null`
and `version: "2026.12.1"`. Every lesson surface repeats that: the badge at the
top, the note under it and the sources box. Do **not** change the status, remove
the labels or add a reviewer name without a named clinician or recognised
first-aid educator signing the content off.

### Bilingual rules

Every learner-facing string is a `Bi` pair (`{ en, hi }`) made with `b()`. The
UI reads the current locale from the existing `useI18n()` store
(`lifeline:locale`), so the EN/हिन्दी switch on the page is the same setting the
rest of the app uses and it is remembered.

- The Hindi is written to be read aloud by a family member, not transliterated
  Sanskrit. English clinical words stay in Latin script beside the Hindi
  explanation the first time they appear.
- Emergency lines, quiz questions, explanations and the scenario are translated
  too. There is no English-only safety text inside a lesson.
- Inline pairs deliberately keep the i18n catalogue denominator unchanged:
  `src/components/academy/copy.ts` holds the UI copy the same way.

### Honest inventory

`ACADEMY_MODULE_COVERAGE` is derived, never hand-written: a module is
`published` only when a lesson points at it, and the other modules render "In
preparation" with their planned topics. The current batch:

- 29 modules planned, 18 with lessons, 11 in preparation.
- 34 lessons, all bilingual, all `awaiting-clinical-review`. Academy 2.0 added
  ten (`lessons/expanded-a.ts` … `expanded-d.ts`) on top of the original
  eighteen; the seven-level expansion added six more
  (`practical-response.ts`, `disaster-preparedness.ts`,
  `advanced-literacy.ts`) and moved the syllabus to seven levels
  (Foundations, First Aid Foundations, Emergency Recognition, Practical Civilian
  Response, Medical Knowledge, Disaster Preparedness, Advanced Medical
  Literacy) with modules `m1`–`m29`.
- 0 lessons clinically reviewed.

The home page and the curriculum page state those numbers; nothing is presented
as a finished lesson when it is only a syllabus line.

## Search

`src/lib/academy.ts` → `searchAcademy(query)`:

- Normalises case, punctuation and whitespace, then expands a small curated
  table of everyday and Hinglish wording (`dil ka daura`, `sugar ki bimari`,
  `lakwa`, `sans phoolna`, `bukhar`, `mirgi`, `zeher`, …) into curriculum tags.
  Devanagari and Latin spellings are both matched.
- Scores title, tags, glossary meanings, summary and lesson body in that order,
  records *why* it matched (shown beside the result), and narrows the list to
  the results near the best score so one strong match is not buried in every
  page that mentions the word. A small stop-word list keeps a typed question
  ("what should I know about asthma?") from matching lessons that merely contain
  "should" or "about".
- Runs `classifyEmergency()` on the same words. At level ≥ 2 the search page
  shows the red "Is this happening now?" panel with **Open emergency mode**
  (`/emergency`) and **Verified numbers (Saath)** (`/saath`) *above* the
  results. Education never displaces emergency guidance — `classifyEmergency()`
  is still the safety floor.

## Progress

`AcademyRecord` stores only what a learner needs: lesson id, last viewed,
completed date, best automatically-graded score, total graded questions, quiz
attempts, bookmark and the last quiz question index for resume. No answers, no
patient details and no free text are stored.

- Signed out: `localStorage["lifeline:academy:v1"]`, validated on read (corrupt
  JSON and unknown shapes are dropped, partial records get defaults).
- Signed in: `public.academy_progress` (owner-only RLS) through
  `src/lib/academy.functions.ts` (`listAcademyProgress`, `recordAcademyView`,
  `saveAcademyQuiz`, `setAcademyBookmark`, `resetAcademyProgress`). Quiz
  scoring happens on the server from the stored answer key; the client cannot
  post "I passed".
- Completion is best-of: 75% or more of the automatically graded questions
  (`Math.ceil(total * 0.75)`) in one attempt marks the lesson complete, and a
  later poor attempt never removes it. Short-answer questions are self-checked
  against a model answer and are excluded from the score in both places.
- The migration `supabase/migrations/20261210120000_academy_progress.sql` is
  idempotent, grants nothing to `anon`, and extends `clear_my_safety_data()` so
  "Delete my data" removes these rows too. `src/integrations/supabase/types.ts`
  is hand-maintained beside it.

## Assistant retrieval

`answerFromLibrary()` attaches up to two academy lessons to a library answer,
and the server function copies the same field onto a model answer. The rule is in
`src/lib/knowledge.ts`: lessons are attached only when the triage level is 0 or
1. An urgent or emergency description gets guidance and Saath numbers and **no**
lesson suggestions, so a red screen can never carry a "learn more" card instead
of an action. The answer card renders them under "Learn more in the Academy".

Each lesson also offers **Ask the assistant about this topic**, which links to
`/assistant?q=<question>`. The route validates that parameter (whitespace
collapsed, 200 characters) and the voice screen only pre-fills the composer and
opens it — nothing is sent until the person presses send, so a crafted URL
cannot ask a question on their behalf.

## Files

| file | role |
| --- | --- |
| `src/routes/academy.tsx` | route, validated search params (`view`, `level`, `lesson`, `q`), language switch, progress load/save/reset |
| `src/components/academy/AcademyHome.tsx` | hero, search, progress card, current level, recommendation, levels, recent |
| `AcademyCurriculum.tsx` | level navigation, modules, published lessons, in-preparation modules |
| `AcademyLessonView.tsx` | the fourteen parts, TOC, symptoms grid, scenario, terms, takeaways, sources |
| `AcademyQuiz.tsx` | MCQ / true-false / scenario / short-answer, feedback, score, retry |
| `AcademyProgressView.tsx` | stats, per-level bars, quiz results, bookmarks, history, reset |
| `AcademySearchResults.tsx` | results and the emergency panel |
| `copy.ts`, `shared.ts` | bilingual UI copy and small formatters |
| `src/styles/academy.css` | scoped `.ac-*` styles (no global selectors) |

## Verification

Verified (v1 pass; current counts are in the 2026-12-18 section below):

- `npx tsc --noEmit`, `npm test` (33 files / 412 tests, including 32 in
  `src/lib/academy.test.ts`), `npm run build`.
- `node scripts/check-academy.mjs` against the dev server at 1265 px and 390 px:
  6 levels, 26 modules, 18 published lessons, 11 in preparation (at that time);
  the home,
  curriculum and progress pages; a lesson with all 14 parts, 4 symptom groups
  (one emergency), 3 external sources and the awaiting-review labels; a full
  quiz run scored and stored; bookmark surviving a reload; the Hindi switch
  changing the title, parts, quiz and bookmark copy and being stored in
  `lifeline:locale`; `dil ka daura` returning "Heart attack and angina" as the
  only result; an emergency description raising the red panel with `/emergency`
  and `/saath`; an unknown word returning the empty state with no emergency
  panel; the completed state rendering (seeded local record) as "1/1 completed"
  on the module and a dated 4/4 row in the progress table; and no horizontal
  overflow at either width.
- `scripts/check-assistant-voice.mjs` and `scripts/check-saath-contacts.mjs`
  still pass unchanged; an educational question now shows academy links while a
  `tel:` emergency control stays first.
- Signed-out progress, search, quiz scoring, the 75% rule, best-of completion,
  the emergency gate and bilingual completeness are unit tested.

Not verified:

- Any signed-in save: no Supabase session was created for this pass, so
  `academy_progress`, `saveAcademyQuiz` server-side scoring and the
  "delete my data" cascade were only type-checked and unit-reviewed, not
  exercised against Postgres.
- Screen-reader traversal, keyboard-only play of a quiz, and the reduced-motion
  path were not driven in a browser.
- The lessons themselves have had **no** clinical or language review. The Hindi
  is machine-drafted like the rest of the app's packs and should be read by a
  fluent speaker before it is used with patients.
- No AI provider, microphone or device voice exists here, so the assistant
  still answers from the curated library and its academy links. "Ask the
  assistant about this topic" hands the question over; it was exercised as a
  pre-filled composer, and the answer that followed came from the library, not a
  model.

## Academy 2.0 (December 2026)

`/academy` was expanded from a six-level shelf into a gamified learning path.
The v1 module catalogue, lessons, search, assistant attachment and
`academy_progress` table are all kept; 2.0 adds a second layer on top.

### Curriculum spine

- `src/data/academy/v2/worlds.ts` defines five difficulty stages (Foundation,
  Explorer, Practitioner, Advanced Learner, Medical Scholar — educational
  labels only, never a qualification), twelve worlds and 45 unit rows. A unit
  lists only written lesson ids in `lessonIds`; unwritten subjects are
  `planned: Bi[]` and render "In preparation". `ACADEMY_CONTENT_VERSION` is
  `2026.12.3`.
- 34 lessons are published across 26 units; 19 unit rows are in preparation and
  show their planned topics. `unitForLesson()` is a lookup over the spine and
  `academy2ContentIssues()` fails the test suite if a published lesson is
  missing from a unit, appears twice, or cites an unknown source id.
- `src/data/academy/v2/index.ts` builds `ACADEMY2_PATH`, decides whether a unit
  is unlocked (the first unit, then at least 60% of the previous published
  unit), and picks the recommended next lesson. Every written lesson is still
  reachable directly at `/academy?lesson=<id>`.
- All v2 content is `awaiting-clinical-review` under `ACADEMY_REVIEW` version
  `2026.12.1`, written in Lifeline's own words from the linked source register.
  Nothing has been clinically or linguistically signed off.

### Assessment engine

- `src/lib/academyAssessment.ts` grades all ten formats: multiple choice,
  multiple answer, true/false, match, image identification, sequencing,
  scenario, fill-in-term, rapid checks and unit tests. `scoreAssessment()`
  returns per-question results, wrong question ids and self-checked ids.
- Feedback explains the right option and, where supplied, why each wrong option
  is wrong (`whyWrongFor`). Short answers are self-checked and excluded from the
  score in both the client and the server.
- Mastery is `learning` (< 75%), `practised` (>= 75%) and `mastered` (>= 90%).
  Completion is best-of at 75% of automatically graded questions. The final
  examination passes at 80% and unlocks when 80% of published lessons are
  complete. The server regrades every submitted assessment from the raw answers
  (`gradeAcademy2Assessment`), so a tampered client score cannot be stored.

### Gamification and revision

- `src/lib/academy2.ts` is the pure engine. XP is event-sourced: every award
  has a unique `event_key` in `xpEvents`, `normaliseProfile()` rebuilds the
  displayed total from those events, and replaying an assessment never farms
  XP. Levels, missions and weekly claims live here too.
- A streak moves only on a day where the daily XP goal was actually met, using
  local-date helpers with the learner's time zone. Milestones are 3, 7, 14, 30,
  50, 100 and 365 days; two freezes are available as an option and nothing
  punishes a missed day. `streakCalendar()` supplies the history view.
- Nine achievements (`v2/achievements.ts`), six daily missions and four weekly
  challenges (`v2/missions.ts`) are deterministic per date/week.
- Wrong answers create a spaced-repetition row (`revisionKey(lessonId,
  questionId)` — composite, because every lesson numbers its questions q1…qn),
  first due ten minutes later, then growing by ease/interval. `revisionKey` is
  used client-side and by the database primary key.

### Medical dictionary and anatomy explorer

- `src/lib/academyGlossary.ts` holds 117 bilingual terms drawn from the
  curriculum; `GlossaryView` searches both languages and filters by body system.
  `searchGlossary()` ranks exact and leading term matches above words that only
  appear inside a definition, so "AED" no longer leads the results for "shock".
  `LessonView` wraps matching terminology in tap-to-explain buttons that open
  the same definition panel inline.
- `src/data/academy/v2/anatomy.ts` holds eight systems and eighteen organs on
  front and back silhouettes, each with structure, functions, conditions,
  warning signs and a link to the related lesson. There is no graphic imagery.
  Markers can overlap on a real body outline, so `AnatomyView` also renders a
  named organ list for every visible organ; markers raise their z-index when
  selected. All Hindi copy in that file is UTF-8 and was repaired after a
  cp1252 mojibake check.

### Notifications

- `src/lib/academyNotifications.ts` decides the single notification that is due
  (daily goal, streak nudge, weekly recap, streak milestone, new content), dedupes
  by key in `notifications.sent`, asks for browser permission on request and
  delivers through the service worker when one is registered, otherwise through
  `new Notification`. A denied permission is shown as denied.
- Reminders fire only while the Academy tab is open (the route polls once a
  minute while visible). There is no push subscription, VAPID key pair or push
  server in this build, so closed-app delivery is **not implemented**, and the
  reminders screen says exactly that in both languages. A manual "Send one
  reminder now" button exercises the real delivery path and reports the real
  outcome; with permission granted in Playwright it delivered and reported
  "The browser accepted the reminder."

### Persistence

- Migration
  `supabase/migrations/20261214120000_academy2_learning_state.sql` creates nine
  owner-only tables with RLS (`user_id = auth.uid()`), grants nothing to `anon`
  and extends `clear_my_safety_data()` so "Delete my data" removes all of it.
  `academy_revision` is keyed `(user_id, lesson_id, question_id)`; an idempotent
  `ALTER` repairs an earlier table created with `(user_id, question_id)`. The
  old `academy_progress` table is untouched.
- Signed out, progress is in `lifeline:academy2:v1` and is seeded once from the
  v1 record (`seedFromLegacy`) without deleting it. `src/lib/academy2Storage.ts`
  validates everything read from storage.
- `src/lib/academy2.functions.ts` loads and saves through owner-scoped upserts;
  `academy_xp_events` and `academy_attempts` use conflict-ignore so replays are
  idempotent. `src/integrations/supabase/types.ts` is hand-maintained beside the
  migration.

### Final certificate

- `ExamView` draws 20 automatically graded questions spread across the published
  lessons, takes no timer and passes at 80%. The result is stored only on a
  pass; a later failed retake does not revoke an earlier pass.
  `CertificateView` renders "LIFELINE ACADEMY — CERTIFICATE OF CIVILIAN MEDICAL
  LITERACY" with the learner's name and repeats that it is education only, not
  a qualification, and can be printed/downloaded from the browser.

### Verification (2.0 pass)

Verified:

- `npx tsc --noEmit`, `npm test` (34 files / 461 tests, including 50 in
  `academy2.test.ts` and the updated `academy.test.ts`), `npm run build`.
- `node scripts/check-academy.mjs` against the dev server at 1265 px and 390 px:
  dashboard, learning path (12 worlds, 5 stages, 45 unit rows of which 23 are
  in preparation, 28 lessons, 1 unlocked unit with the 60% hint), a 14-part
  lesson with 16 tap-to-explain terms and 2 source links, the evaluation check
  run to 75% / 3 of 4 with `Passed` and `+45 XP`, stored XP 60, streak 1, goal
  met, 4 XP events, 4 attempts, 1 revision row and the `first-steps` badge,
  bookmark persisted across reload, Hindi switch on the lesson plus path,
  anatomy organ list and glossary in Hindi, lesson search (1 result for asthma;
  `chest pain` raises the `/emergency` panel and no panel for asthma), glossary
  (117 terms, 17 for "heart"), anatomy (11 markers + 11 organ buttons, back
  view 6, 4 detail sections), achievements (9 badges, 7 milestones, 35-day
  calendar), revision with a seeded due item rendering the right lesson, the
  reminder permission chip and real test notification, the locked exam gate with
  "1 / 23 required lessons completed · 28 published in total", the certificate,
  and a full 20-question final exam run (unlocked with 28 seeded completions,
  result screen rendered, 45% not passed, nothing stored because no pass).
  Emergency mode was opened afterwards: SOS press-and-hold button present, no
  academy links, no overflow. The assistant still attaches the asthma lesson
  with `tel:112` first. No console errors and zero horizontal overflow at either
  width.
- Screenshots and the JSON result are in `release-evidence/academy2-*`.

Not verified:

- Any signed-in save or server regrade: no Supabase session or database was
  available this pass, so `loadAcademy2`, `saveAcademy2`, `gradeAcademy2Assessment`,
  the nine tables, their RLS and the revised `clear_my_safety_data()` are
  type-checked and reviewed only. The migration's `ALTER` was not run against
  Postgres.
- A notification delivered through a real service worker (the test used the
  page `Notification` fallback because no worker was registered in that context).
- Closed-app or background reminders — not implemented in this build.
- Screen-reader traversal, keyboard-only exam play, reduced-motion and real
  device notifications.
- Clinical or Hindi-language review of any lesson, glossary term, anatomy entry
  or exam question. None has been reviewed by a clinician or fluent reviewer.

## Visual world and companion (redesign pass, 2026-12-15)

- **Scope.** Only `/academy` was restyled. `src/styles/lifeline-academy.css`
  is imported after `academy2.css` in `src/styles.css` and every rule is
  scoped to `.la-world` (the academy `<main>`) or the new `.la-*` shell/home
  classes; it re-points `--ll-*`/`--ac2-*` tokens inside `.la-world`. Emergency
  mode, `/learn`, `/practice`, `/assistant` and the other learning routes keep
  their existing appearance. `Nav.tsx` hides the site header/tab bar on
  `/academy*` because the route now renders its own shell.
- **Palette.** `#100609` base, `#1A0B10` panels, `#B91F35` crimson,
  `#4A101D` burgundy, `#D9A441` gold, `#B98A46` antique gold, `#F5E6CD` ivory,
  with restrained orange highlights, radial glows, gold hairline borders and a
  subtle architectural arch/grain motif. No neon, flat white or glass panels.
- **Shell** (`AcademyShell.tsx`): top bar with brand, Level / XP / Streak HUD,
  EN·हि toggle (sheet on phones), notification bell -> Reminders with a
  revision dot, and profile; desktop sidebar for the 8 academy views plus
  Emergency and Back to Lifeline; fixed mobile bottom bar (Home, Learning path,
  Revision, Achievements, More) with a More sheet (views, Emergency, Back to
  Lifeline, English/हिन्दी). The sheet locks body scroll and closes on Escape
  or scrim click.
- **Lifey** (`Lifey.tsx`): inline SVG medical robot (white body, red cross,
  headset, red cape, digital face), six moods with different eyes/mouth/pose
  and CSS animation (`la-lifey-*`), plus `LifeySay` bubble. Moods appear on
  home (happy welcome, encouraging quests), path (teaching), lesson (teaching,
  then celebrating/encouraging on result), exam intro/result, achievements and
  revision (empty/active/result). Animations stop under
  `prefers-reduced-motion`.
- **Home** (`Dashboard.tsx`): welcome banner "Welcome to Lifeline Academy,
  [name]!" with the specified tagline, Lifey bubble, start/learning-path
  actions and real level/XP/streak/today chips; interactive `JourneyMap`
  (12 real worlds, 5 stages, open/done/locked states, per-world progress and
  remaining XP, locked -> path, open -> next lesson); six-stat Level overview;
  daily goal with range picker and optional freeze; practical challenges card
  linking to `/practice`; recommended chapter; daily quests with claim buttons
  and reset note; achievement showcase; weekly challenge; weekly streak strip;
  revision; final exam/certificate. Every number comes from `dashboard`/
  `profile`; there is no seeded or hardcoded progress.
- **Copy.** New chrome/home/mascot strings are `{en, hi}` pairs in
  `src/components/academy/v2/copy.ts` (`A2Key`), so the i18n catalogue
  denominator is unchanged; dynamic titles from lessons/organs remain data.
- **Verification.** `tsc --noEmit`, `npm test` (34 files / 462 tests),
  `npm run build`, and `node scripts/check-academy.mjs` at 1265 px and 390 px.
  The script now waits for `.la-world`, checks the HUD values, old header gone,
  12 journey nodes (1 open / 11 locked), 5 stage labels, real node clicks
  (locked -> path, open -> first lesson), sidebar visible at desktop / hidden
  on phone, mobile nav and More sheet (opens, 6 links, 2 language buttons,
  body scroll lock, Escape close, unlock), lesson guide mood, enabled
  Previous/Next chapter, result mascot mood, and Hindi switching through the
  desktop toggle or the phone sheet. All prior checks still pass; Emergency
  mode reports `academyShell: 0`, one `.ll-em` chrome, one `.ll-sos-button`,
  no academy links and zero overflow. No console errors; zero horizontal
  overflow in every checked view at both widths. Evidence screenshots are in
  `release-evidence/academy2-*` (script output) and
  `release-evidence/redesign-*` (desktop/tablet/phone inspection).
- **Not verified:** visual match to a reference image (none was available;
  built from the written palette/atmosphere specification), signed-in learner
  name (guest "Learner" only), screen-reader traversal, real reduced-motion
  browser, physical touch devices/iOS Safari, and any clinical or Hindi
  review. No curriculum, progress schema, migration or Emergency Mode file was
  changed by this pass.

## Cinematic gothic expansion (2026-12-15)

- **Companion.** `Lifey.tsx` now draws an anime-inspired young doctor in a
  white coat with stethoscope and red tie, with six moods (happy, teaching,
  thinking, celebrating, encouraging, concerned) that change the face, brows,
  arms and props (wave, pointer/book, thought pose, cheer, heart/thumbs-up,
  comfort). Blink and arm/prop loops are CSS and stop under
  `prefers-reduced-motion`. `Lifey` / `LifeySay` keep their public API.
- **Artwork.** `MedicalArt.tsx` holds original inline SVG plates for 19 topics
  (heart, brain, lungs, cells, immune, body, first aid, CPR, emergency,
  infection, medicine, mental health, child, environment, evidence, lab,
  vitals, public health, poison) with `artTopicForLesson()` and
  `artTopicForOrgan()`, so each lesson/anatomy organ shows its own subject.
  Plates appear in the Continue Learning card, lesson heads, world heads,
  anatomy detail, restructured page heads (revision, dictionary, exam,
  reminders) and Game Zone cards. No raster assets or network requests.
- **Home and shell.** The hero adds gothic window/arch shapes, drifting
  particles, the quote "A little knowledge can make a big difference." and the
  doctor companion with its bubble. The shell adds a crimson-active sidebar, a
  quote card, the "Lifeline AI (Saathi)" link to `/assistant` (existing
  identity, unchanged), a bell count and the crimson footer ribbon "Be Aware.
  Be Prepared. Be The Lifeline." with an animated heartbeat line. `copy.ts`
  keeps all new copy as `{en, hi}` pairs, so the i18n denominator is unchanged.
- **Progress and rewards.** `ProgressRing.tsx` renders a real `role="progressbar"`
  arc from actual values: overall completion on home, lesson/exam/revision
  results and achievements progress. `Medal.tsx` draws earned/locked medallions
  in the showcase and achievements view. Home has the "Your Learning Progress"
  panel (ring, chapters, quizzes passed, streak, XP/level, badges), Continue
  Learning card with topic art and chapter %, Daily Quest hero with the doctor
  chibi, reset countdown, per-quest bars and "Start Quest", the 12-world
  `JourneyMap` with a body silhouette and path button, and the illustrated
  achievement showcase.
- **Game Zone.** `GameZone.tsx` adds five cards over real academy data:
  Health Quiz Blitz and Emergency Knowledge Challenge (auto-graded questions
  from `ACADEMY_LESSONS`), Organ Explorer (organs and their body systems),
  Medical Mystery (links to `/practice`) and Anatomy Explorer (opens the
  anatomy view). Each game has progress dots, option feedback, an explanation,
  result score, replay and close. Games are explicitly practice-only: they never
  write XP, streaks, revisions or completions, which the check asserts (XP
  unchanged before/after).
- **Lessons and views.** Lesson heads show the lesson's topic plate and the
  bookmark button; "How professionals…" and "Prevention" are expandable
  `<details>` panels around the same content with a checkpoint linking to the
  assessment and a ring on the result. Revision, Dictionary, Final examination
  and Reminders gained themed page-head plates/Lifey guides; revision and exam
  results use rings; achievements, anatomy and learning path keep real data
  only. All 34 lessons remain `awaiting-clinical-review` (the 28 lessons of
  that pass plus the six added in the 2026-12-18 seven-level expansion).
- **Verified.** `npx tsc --noEmit`; `npm test` (34 files / 462 tests, exit code
  1 is the known Vitest Vite-config warning artefact); `npm run build`;
  `node scripts/check-academy.mjs` (exit 0) at 1265 px and 390 px with the new
  assertions. Dashboard: quote/ready copy, progress ring role/value, 4 progress
  rows, laurel, Continue art, 5 game cards/art, chibi, reset timer, "Start
  Quest", sidebar quote, ribbon tagline; Game Zone: opening Health Quiz Blitz,
  options, wrong/correct feedback, practice-only note, close, XP unchanged;
  lesson head art; all previous checks (12 worlds/5 stages, path, 14 parts,
  terms, sources, assessment, bookmark, Hindi, search, glossary, anatomy,
  9 badges, milestones, revision seed, notification test, locked exam gate,
  certificate, 20-question exam) still pass. Zero console errors and zero
  horizontal overflow in every checked view at both widths. Evidence:
  `release-evidence/academy2-*` and `release-evidence/r3-*` (including mobile
  game cards/panel, continue card, quests, journey, ribbon, glossary/exam on
  phone, and desktop games/panel/achievements/revision/reminders/anatomy).
- **Not verified:** no image-generation model/credentials exist here, so all
  art is hand-built SVG (no reference-image pixel comparison); any signed-in
  profile name or server-side save; physical touch/phone, iOS/Safari,
  screen-reader traversal, real reduced-motion browser, and any clinical or
  Hindi review. Emergency Mode, `/assistant`, `/practice`, curriculum data,
  migrations and progress schema were not changed.

## Seven-level expansion (2026-12-18)

- `levels.ts` now has seven levels and 29 modules: Foundations, First Aid
  Foundations, Emergency Recognition, Practical Civilian Response, Medical
  Knowledge, Disaster Preparedness and Advanced Medical Literacy. Module order
  and level are derived from `LEVEL_PLAN`; `m27` (practical civilian response),
  `m28` (disaster preparedness) and `m29` (advanced medical literacy) are new.
- Six new full 14-part bilingual lessons were added:
  `lessons/practical-response.ts` (`scene-safety-calling`,
  `supporting-distress`), `lessons/disaster-preparedness.ts`
  (`flood-water-safety`, `fire-smoke-safety`,
  `household-disaster-preparedness`) and `lessons/advanced-literacy.ts`
  (`ethics-consent`). Each carries its own sources, scenario, quiz, do/avoid
  lists and emergency lines; no dose, brand, prescription or dangerous civilian
  procedure is presented as an action.
- The curriculum is now 29 modules (18 with lessons, 11 in preparation) and 34
  lessons, all `awaiting-clinical-review` with no reviewer name and
  `ACADEMY_REVIEW.version` `2026.12.1` unchanged. `ACADEMY_CONTENT_VERSION` is
  `2026.12.3`; the six lessons fill v2 unit rows, leaving 26 published units and
  19 in preparation out of 45 rows. `QuestionCard.tsx` now renders options for
  `multiple-answer` questions as well, fixing the exam run that stalled with no
  `.ac2-option`.
- `AcademyShell.tsx` keeps the fixed top-bar SOS link (`la-top-emergency`) back
  to `/emergency` on every view and width, so Emergency Mode is one tap away
  without going through lessons or game menus.
- **Verified:** `npx tsc --noEmit`; `npm test` (35 files / 467 tests); `npm run
  build`; `node scripts/check-academy.mjs` (exit 0) at 1265 px and 390 px with 7
  levels, 29 modules, 34 lessons, all six new lesson ids, the 14 parts, sources,
  the 20-question exam run, emergency mode and zero overflow/console errors.
  Evidence: `release-evidence/academy-check-latest.json`.
- **Not verified:** no clinical or fluent-Hindi review of the new lessons or
  their Hindi strings, no signed-in save/server regrade (no Supabase session or
  database here), and no screen-reader or physical-device pass.

## Academy learning tutor (2026-12-20)

- `src/lib/academyTutor.ts` is the on-device learning-only tutor engine and
  `src/components/academy/v2/TutorView.tsx` is its view inside `/academy`
  (`?view=tutor`). It answers only from published Academy lesson text
  (`searchAcademy`), the existing `GLOSSARY` and the learner's real
  revision/weak-area profile (`dueRevisionItems`, `weakAreas`). It makes no
  network request, needs no model provider and never writes XP, streaks,
  completions, revision rows or any other progress; `academyTutor.test.ts`
  pins the no-mutation and source-separation rules.
- It is deliberately separate from the Lifeline emergency assistant
  (`/assistant`): the sidebar and mobile-sheet "Academy Tutor" controls are
  buttons that open the Academy view, and the tutor view has no link to
  `/assistant`, so emergency workflows are not mixed with education.
- When the question wording is acute or personal (`I have chest pain`,
  `my father has chest pain right now`, `I am having a heart attack`, Hindi
  `मुझे अभी सीने में दर्द है`), the tutor returns an emergency-only answer with
  no lessons or follow-ups, and the UI shows the emergency call panel
  (`/emergency`, `/saath`, `tel:` to the configured emergency number). A
  learning question about an emergency topic (`what is a heart attack`,
  `I am learning about a heart attack`) still gets the educational lesson
  answer plus a non-alarming emergency notice panel. When wording is
  ambiguous, the emergency path wins.
- Copy for the tutor lives as `{en, hi}` pairs in
  `src/components/academy/v2/copy.ts`; styling is scoped `.ac2-tutor-*` in
  `src/styles/lifeline-academy.css`.
- Verified: `npx tsc --noEmit`; `npm test` (36 files / 477 tests, including the
  8 tutor tests); `npm run build`; and the updated `scripts/check-academy.mjs`
  (1265 px and 390 px) driving the tutor view: ask "what is the heart", open a
  cited lesson, ask "I have chest pain right now" and see the emergency answer
  with `/emergency` and `tel:112`, ask "what is a heart attack" and see the
  lesson plus notice panel, XP unchanged, no `/assistant` link, zero console
  errors and zero horizontal overflow. `scripts/release-check.cjs` adds the
  same 390 px tutor journey.
- Not verified: any live model answer (none exists here), signed-in progress
  context beyond the local profile, screen-reader traversal in the tutor view,
  and fluent-Hindi/clinical review of the tutor strings.

## Academy 3.0: 34-domain expansion (2026-12-23)

The 7-level / 29-module spine, the 12 worlds / 5 stages, every existing
lesson id and the review status are unchanged. On top sits the 34-domain
master curriculum in `src/data/academy/v3/`:

- `domains.ts` — d01–d34 (medical science foundations through myths and
  critical thinking). Each domain lists published lesson ids (every lesson
  in exactly one domain) plus planned topics shown as "In preparation".
  `academy3DomainIssues()` is the integrity check.
- `lessons-a.ts` / `lessons-b.ts` — 30 new full fourteen-part bilingual
  lessons (64 published total), built with `lessonBuilder.ts` into the same
  `Lesson` shape, graded by the same engine, each on exactly one v2 unit
  (one new unit, `body-u5`; 35 of 46 unit rows published). No dose, brand,
  prescription or prognosis text is present; `academy3.test.ts` scans for
  dose units.
- `cases.ts` — 8 branching civilian case studies (breathlessness, chest
  pressure, toddler dehydration, older-adult confusion, allergic reaction,
  head injury, lab report, sports knee). Exactly one safe option per
  decision, with feedback. Practice only: the player writes no XP/progress
  and contains no dialler, SOS, share or sensor action; emergency debriefs
  link `tel:112` and `/emergency`.
- Views: `?view=library` (domain cards with mastery progress, search via
  `searchAcademy` with emergency escalation, honest planned topics),
  `?view=lab` (8 interactive physiology models — heart, breathing, kidney,
  glucose, nerve, muscle, immune, narrowing artery — illustrative values
  only, slider/button controlled, `prefers-reduced-motion` safe),
  `?view=cases` (the case player). Anatomy gained skin, eyes, ears,
  bladder and gallbladder organs linked to published lessons; lesson
  headers show their domain chip.
- `src/lib/academyMastery.ts` — pure per-domain completion/mastery rollups
  and weak-domain recommendations over the existing v2 profile. No new
  storage, no new tables, no answer storage.

Domains with no published lesson yet (shown honestly as in preparation):
d23 fitness/sleep/lifestyle, d30 specialties, d32 technology, d33
terminology (the glossary view serves lookups meanwhile). `ACADEMY_CONTENT_VERSION`
is `2026.12.4`; `ACADEMY_REVIEW` remains `2026.12.1`, awaiting clinical
review, with no reviewer named. Verified here: `tsc --noEmit`,
`npm test` (488 tests), `npm run build`, and browser checks of
library/lab/cases plus Emergency Mode unchanged. Not verified: signed-in
saves for the new lessons (same grading path, no session created in this
workspace), clinical or fluent-Hindi review.

## Lifey reconstruction: anime-doctor rig and cue engine (2026-12-23)

- The character is rebuilt from the supplied reference artwork as a young male
  anime doctor: dark espresso-brown layered hair with a side-swept fringe and
  side locks, thin black rectangular glasses, amber-hazel eyes with a real
  eyelid (a clip-path lid per eye), a small confident smirk, a white open lab
  coat over a white shirt with a **teal** tie, a **black** stethoscope with a
  **teal** chestpiece and a round teal badge. Canvas 240x340 at bust
  proportions; one character everywhere, no per-screen variant.
- `src/components/academy/v2/lifey/spec.ts` is the identity record: 16
  expressions, each a tuple of brow / eye / mouth / head tilt / lean / gesture
  plus gaze and optional blush, sparkle, thought, confetti and heart props.
  No expression is represented by a colour change.
  `CALM_EXPRESSION` maps playful faces to instructional ones for
  emergency-preparedness surfaces.
- `lifey/engine.ts` is pure: a cue resolves to a reaction with priority,
  duration and a bilingual line. `nextStage()` refuses a lower-priority
  interruption, refuses an equal-priority repeat inside `CUE_COOLDOWN_MS`, and
  lets the reaction expire; `resolveCue(..., { calm: true })` swaps playful
  reactions for calm ones.
- `lifey/LifeyStage.tsx` owns the one running reaction for the whole Academy:
  `LifeyStageProvider` wraps `/academy`, screens raise cues with
  `useLifeyCue()`, and `LifeyCompanion` shows the contextual line. `Lifey`
  merges a stage reaction with its own `mood`/`state`; a direct tap wins over
  both.
- Cues raised today: entrance or return after 30 minutes (provider), chapter
  open (`AcademyLifeyCues`; `hard-topic` for emergency-topic lessons), chapter
  close (farewell), level up, streak growth, every graded quiz answer
  (`AssessmentRunner`, `GameZone`), chapter completion and a new badge
  (`LessonView`), plus tap and hover on the character itself.
- Idle life is CSS (`la-lifey-*`): blink, breathing, two hair-sway layers, a
  7.2 s float, head tilt/lean transitions, gesture rotations and prop loops,
  all disabled under `prefers-reduced-motion`. Gaze follows the pointer
  (clamped, skipped under reduced motion).
- The hero character is a real control again: `.lah-hero-actors` no longer
  marks it `aria-hidden` and `.lah-guide` restores `pointer-events: auto`.
  Before this pass the hero mascot could not be tapped and was hidden from
  assistive technology.
- Verified: `tsc --noEmit`, `npm test` (39 files / 524 tests), `npm run build`,
  and preview checks at 1265 px and 390 px — idle animations running, tap
  reaction with the cooldown and return to base, a graded quiz answer driving
  the correct/incorrect reaction with its line, zero horizontal overflow, and
  `/emergency` rendering no Lifey element with the press-and-hold SOS present.
  NOT verified: a physical device, iOS Safari, screen-reader traversal of the
  character, and any clinical or fluent-Hindi review.

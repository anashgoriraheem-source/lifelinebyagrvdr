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
| `levels.ts` | the fixed syllabus: 6 levels, 26 modules, bilingual titles, descriptions, audience and planned topics |
| `lessons/foundations.ts` | `body-organisation`, `vital-signs`, `blood-pressure` |
| `lessons/cardio-neuro.ts` | `heart-attack-angina`, `stroke`, `asthma` |
| `lessons/common-conditions.ts` | `diabetes-hypoglycaemia`, `seizures`, `sepsis`, `dengue-malaria-fever` |
| `lessons/first-aid.ts` | `cpr-choking`, `severe-bleeding-burns` |
| `lessons/poisoning-child.ts` | `poisoning`, `child-fever` |
| `lessons/mental-tests.ts` | `depression-anxiety`, `medical-tests` |
| `lessons/medicines-myths.ts` | `medication-safety`, `health-myths` |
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

- 26 modules planned, 15 with lessons, 11 in preparation.
- 18 lessons, all bilingual, all `awaiting-clinical-review`.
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

Verified:

- `npx tsc --noEmit`, `npm test` (33 files / 412 tests, including 32 in
  `src/lib/academy.test.ts`), `npm run build`.
- `node scripts/check-academy.mjs` against the dev server at 1265 px and 390 px:
  6 levels, 26 modules, 18 published lessons, 11 in preparation; the home,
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

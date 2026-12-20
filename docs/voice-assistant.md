# The Lifeline voice assistant screen

`/assistant` is a full-screen, voice-first conversation built around one orb. It
replaces the earlier stacked page (hero, chat panel, mode buttons, guide select,
local search, source list) with a single interaction surface while keeping the
existing assistant backend, triage engine, first-aid library, verified directory
and emergency controls.

No new dependency was added. The orb is layered CSS, the states are a small pure
reducer, and the voice paths are the existing `useSpeech` hook.

## Files

| File                                                    | Role                                                                 |
| ------------------------------------------------------- | -------------------------------------------------------------------- |
| `src/routes/assistant.tsx`                              | Route, head metadata, `?guide=` validation and sheet close           |
| `src/components/assistant/AssistantVoiceScreen.tsx`     | Whole screen: state wiring, conversation, controls, sheets            |
| `src/components/assistant/AssistantOrb.tsx`             | The orb (memoised; static layers + a state attribute)                |
| `src/lib/assistantUiState.ts`                           | Pure UI state machine: idempotent transitions, stale-answer rejection |
| `src/lib/understanding.ts`                              | Per-turn understanding: language, people, symptoms, onset, intent, follow-up |
| `src/lib/consultation.ts`                               | Folds the visible conversation into one consultable state            |
| `src/lib/assistantVoiceCopy.ts`                         | Error → message mapping and safe answer excerpts                     |
| `src/styles/assistant-voice.css`                        | Scoped `.av-*` styling, states and reduced motion                    |
| `src/hooks/useSpeech.ts`                                | Live recognition, recorded fallback, real level/beat, speech output  |
| `src/components/Nav.tsx`                                | Skips the site chrome on `/assistant` only                           |

## The orb shows a real state, never a decorative one

`applyVoiceUiEvent` (in `assistantUiState.ts`) is the only place the visible
phase changes. The screen feeds it real events:

| Visible state | Caused by                                                                 |
| ------------- | ------------------------------------------------------------------------- |
| `idle`        | No request in flight, microphone off, nothing speaking                     |
| `listening`   | `speech.listening` or `speech.recording` became true (microphone is open)  |
| `processing`  | A real `askAssistant` request is in flight, or recorded audio is being transcribed |
| `speaking`    | `SpeechSynthesisUtterance.onstart` fired; cleared on end/error/cancel      |
| `emergency`   | A real triage level ≥ 2 arrived, or a prior session is still open          |
| `error`       | A typed microphone/transcription failure                                   |

Rules enforced by the reducer and its tests:

- Starting to listen while a request is in flight is ignored, so the screen can
  never show "Listening" while an answer is on its way.
- Every request carries a monotonic id. An answer or failure from an older
  request is dropped, so a slow first request cannot overwrite a newer turn.
- A potential emergency is sticky. A later level-0 answer cannot clear it; only
  an explicit "I'm safe" (or a page reset) does. This matches the server-side
  emergency state machine.
- `speak-start` is ignored while processing, and speech end cannot return a live
  emergency to idle.
- Speech can only start from `onstart`; a browser that refuses to speak leaves
  the screen in its previous state instead of claiming audio is playing.

The environment state (`data-state`) also drives the palette: navy/teal for
normal use, controlled medical red for a possible emergency, amber for a
microphone failure. With `prefers-reduced-motion: reduce` every orb animation is
switched off but the orb stays drawn (verified: computed `animation-name: none`).

## Conversation

- Voice is the primary input. One press starts capture; a second press stops it.
  Live recognition and the recorded fallback both end in the same place: the
  transcript becomes the question.
- The screen auto-sends a completed spoken turn, because the interaction is
  voice-first. What was heard is always visible in the conversation, and "Edit
  what was heard" puts the last spoken question back in the composer so a
  mis-hearing can be corrected before resending.
- A typed fallback is always one press away (keyboard button, or "Type instead"
  in the error box) and is closed again after sending.
- The answer card under the orb shows the excerpt (sentence-aware, never
  mid-word) and the conversation sheet lists every turn with its urgency label
  and up to three source links. The separate line under the orb is used only
  before an answer exists (welcome, listening, processing, error), so the same
  text is not printed twice and the card keeps its room on a laptop screen.
- Follow-ups keep context: the visible conversation (up to 12 turns, including
  the assistant's own answers) is sent with each request, and the server folds it
  into one consultation state. "he is also sweating" keeps the chest pressure
  from two turns earlier; a new named person starts a new state.
- The language selector in the header changes the interface and recognition
  language together (English, Hindi, plus any locale pack in the app). The
  default is **Auto — match my language**: the reply follows the person's own
  words (Devanagari → Hindi, Romanised Hindi/Hinglish → natural Hindi/English),
  and an explicit choice always wins. The microphone listens in `hi-IN` for
  Devanagari and `en-IN` for Hinglish/mixed.
- The last answer card carries a short **"What I understood"** line — for
  example *your father · dizziness, chest pressure · started within hours*. It
  is not a form and never presented as a diagnosis; **"That's not right"** opens
  the composer with a correction prefix so a misunderstanding can be retracted
  before anyone acts on it. A speech-recognition fix is shown separately in the
  transcript ("Recognised as: heart attack") and never replaces the person's own
  words.
- The stored first-aid library is English. With no model configured, a Hindi
  speaker gets the English guide and a stated language-fallback note; nothing is
  machine-translated and no Hindi guidance is claimed.

## Speech output

- Answers are spoken when the speaker control is on. Emergency answers turn it on
  so the instructions are heard even if the person had muted earlier.
- Long answers are split into sentence-sized utterances (≈180 characters). Some
  mobile browsers stop a single long utterance early; queuing chunks keeps the
  whole answer audible and makes stop responsive between chunks.
- Starting a new answer increments a speech sequence, so a queued chunk from the
  previous answer can never speak over the new one. `cancel()` followed
  immediately by `speak()` is dropped by mobile Chrome, so the next utterance is
  deferred by a short timer; that is what makes a replacement answer reliably
  audible.
- Play/pause, stop, and "Read aloud" on the last answer are real controls, not
  decoration. Starting to listen interrupts playback (barge-in).
- Pause/resume only act while the browser reports speech is actually playing.
- A browser without `speechSynthesis` disables the speaker control and says
  nothing is being read; the transcript remains.
- Saath contact answers speak the published number digit by digit in its printed
  groups (`numbersForSpeech()` / `speakableNumber()` in `src/lib/saathContacts.ts`),
  so "1800-116-117" is queued as "1 8 0 0, 1 1 6, 1 1 7". The visible text keeps
  the published formatting, and only numbers that exist in the directory are
  transformed. No device voice exists in this workspace, so the audible result of
  that transform is not verified here.

## Verified Saath contacts in the conversation

When a turn asks for a service, the answer panel shows one card per record read
from Saath: name, published number, description, coverage, hours, source link,
check date, scope, a Verified / Not independently verified label, Call now
(`tel:` from the record), Copy number and Open Saath. 112 leads, a state-matched
record outranks the national fallback, and a record Saath does not carry produces
no card at all. The card note says the call control opens the phone app and that
Lifeline cannot confirm a call connected. The orb, this layout and the emergency
row are unchanged.

## Emergency access

The red row sits above the main controls and is never hidden, replaced by the
orb state, or pushed into a menu:

- **Call 112** – a `tel:` link built from the verified directory entry.
- **Start SOS** – calls the existing `startSos()` and opens `/emergency`; no
  conversation is required first.
- **Saath numbers** – the verified directory at `/saath`.
- **I'm safe** – appears only while the emergency state is active; it closes the
  local session and says nothing was sent.

Nothing is dialled, texted or shared automatically. The line under the orb in an
emergency says so explicitly ("Nothing is sent automatically"). The screen never
claims a call connected.

## First-aid guides

`/guide` links to `/assistant?guide=<id>`. The route validates the id and the
screen opens the guide as a full-height sheet over the orb: intro, steps, the
"avoid" lines, draft/review status, read-aloud and a back control. Closing it
clears the search parameter. An unknown id is dropped, exactly as before.

## Accessibility and layout

- The orb is `role="img"` with the current state as its label, and the state
  also appears in a `role="status"` region (`aria-live="polite"`).
- All controls are real buttons or links with accessible names; touch targets are
  at least 44 px except the small inline text actions, which sit in a 40 px row.
- The visual text is secondary to the orb but never the only channel: every
  state has a word label.
- Full-height layout uses `100dvh` with safe-area padding, and the viewport meta
  now asks mobile browsers to resize content for the keyboard
  (`interactive-widget=resizes-content`). While typing, the orb shrinks, the
  answer card and footer hint step aside, and the emergency row stays visible.
- Verified at 360 × 640, 390 × 844, 768 × 900, 1265 × 900 and 1440 × 900 with
  no horizontal overflow, both idle and with the emergency answer present, and
  with the composer open. On short screens the orb steps back, the card keeps up
  to four lines in an emergency, and the emergency row is never scrolled away.
- The conversation sheet scrolls as one surface; the turn list has no nested
  scrollbar, so a long first-aid answer cannot look cut off mid-sentence.
- The mobile app padding (`main { padding-bottom: 160px }` for the bottom bar) is
  reset on this screen only, because the screen owns its own footer.

## Verification record (2026-12-09)

Scripted Chrome against the dev server (`scripts/check-assistant-voice.mjs`),
re-run after the conversation-understanding pass:

- idle at 1265 and 390 px: orb `idle`, title "Emergency Assistant", no site
  header, `tel:112`, Start SOS and Saath buttons present, zero overflow, no
  console errors;
- with live recognition removed: the screen takes the recorded path and shows
  "server transcription is not configured" plus the typed fallback (and no retry
  button, because a retry cannot make an unconfigured provider exist), and no
  transcript is invented;
- typed "my father is not breathing and he is unconscious": state and orb become
  `emergency`, "I'm safe" appears, Call 112 and Start SOS stay visible, and the
  answer names the warning signs;
- conversation sheet shows the heard question, the assistant answer, "Possible
  life-threatening emergency", and "No AI model is configured on this
  deployment";
- reload while in emergency keeps the emergency; "I'm safe" returns to idle;
- Hindi interface shows "आपातकालीन सहायक" and "112 पर कॉल करें";
- `?guide=cpr` opens the CPR guide (8 steps, review-pending note), closing it
  returns to `/assistant`, and an unknown id is dropped;
- offline (`setOffline`) answers from stored guidance and shows the offline
  notice;
- Start SOS navigates to `/emergency`, the Saath control to `/saath`, and Call
  112 is a `tel:` link (no call can be placed from a headless browser);
- reduced motion: computed `animation-name: none`, orb still drawn.

A second scripted pass (2026-12-09) drove a typed conversation end to end:
follow-up context (`he also has pressure in the chest and is sweating` raised the
same father to level 3 while keeping the earlier dizziness), a correction
(`sorry, not chest pressure, he has stomach pain` retracted it in the understood
line), and a Devanagari message (understood as mother + breathing difficulty at
level 2, English library text with the language note). Every state change came
from a real browser event, and no console errors occurred.

`npx tsc --noEmit` clean, `npx vitest run` **31 files / 340 tests pass**,
`npm run build` succeeds.

## Not verified here

- No microphone, speech-recognition key or STT provider exists in this workspace,
  so no real speech was captured or transcribed, and no permission prompt was
  answered by a person.
- No device voices exist in headless Chrome, so speech output was not heard; only
  the control wiring and the no-voice fallback were exercised.
- No live model answer has ever run here; every answer in the checks came from
  the stored library.
- No phone call, SMS, SOS dispatch or native Android path was exercised. "Call
  112" opens the dialler link; the screen cannot know whether a call connected.
- Screen-reader traversal and iOS Safari layout (dynamic toolbar, keyboard) were
  not tested on hardware.

## Academy tutor is a separate learning surface (2026-12-20)

- `/assistant` remains the Lifeline emergency assistant described above. The
  Academy now has its own on-device learning tutor at `/academy?view=tutor`
  (`src/lib/academyTutor.ts`, `src/components/academy/v2/TutorView.tsx`). It
  answers only from published Academy lessons and the medical dictionary, never
  calls an alarm/dispatch/geolocation/share path, and never writes progress or
  XP. Its sidebar and mobile-sheet entry is a button inside the Academy shell,
  not a link into `/assistant`.
- Wording that suggests an emergency happening now stops the lesson answer and
  points the learner to `/emergency`, `/saath` and a real `tel:` emergency
  number. A learning question that merely names an emergency topic still gets
  the lesson summary plus a visible emergency notice panel.
- There is no model provider in the tutor either; every answer is deterministic
  and comes from the curated bilingual curriculum.

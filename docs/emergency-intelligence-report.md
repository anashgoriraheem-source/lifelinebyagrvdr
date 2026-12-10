# Lifeline emergency-intelligence upgrade — 18-point technical report

Date: 2026-12-06, extended 2026-12-09
Scope: the assistant, emergency detection, SOS orchestration, voice, first-aid
library, sources, offline behaviour, the Saath verified directory, security and
tests.

This report describes what is implemented in this repository. It separates
**verified here** (commands/tests run in this workspace) from **implemented but
unverified** (needs credentials, a device or a clinician). Nothing here claims
production readiness.

---

## 1. Real conversational AI, server-side only

**Implemented.**

- `src/lib/aiProvider.server.ts` supports two transports behind one interface:
  - `gemini` — Google `generateContent`, preferred;
  - `openai-compatible` — any `/chat/completions` endpoint.
- Provider selection: `LIFELINE_AI_PROVIDER`; endpoint normalisation accepts a
  base URL, a `models/…` path or a full URL; HTTPS is required except for
  `localhost`.
- 25 s timeout, one retry for 429/5xx/network failures, no retry for a timeout or
  rejected credential, response cap, empty/blocked/safety-refusal handling.
- The key is read only on the server, never logged, never returned and never
  placed in a `VITE_*` variable.
- `src/lib/assistant.functions.ts` keeps the existing auth, rate limit, locale
  and context-loading pipeline. The browser calls `askAssistant()`; it never
  calls a provider directly.
- The curated library remains the fallback whenever the provider is absent,
  fails, times out or returns unacceptable text.

**Unverified:** no provider key exists in this workspace, so no live model call
has run. Model quality, latency and Hindi/Hinglish fidelity are unknown.

---

## 2. English, Hindi, Hinglish and informal text

**Implemented.**

- `src/lib/triage.ts` carries phrase-backed rules in English, Devanagari Hindi
  and Romanised Hinglish (`saans nahi`, `behosh`, `bahut khoon`, `seene mein
dard`, `dil ka daura`, `zeher`, `khudkhushi`, …).
- `detectLanguage()` reports `en`, `hi`, `hinglish` or `mixed`.
- Normalisation handles case, Unicode NFKC, curly quotes, repeated whitespace and
  ellipses, so an incomplete voice transcript such as
  `"he collapsed ... not ... breathing"` still matches.
- Negation and resolution are handled: `"no chest pain"`, `"dard nahi"`,
  `"fainted but is awake now"`.
- The model prompt asks for the answer in the selected language; a language
  fallback flag is set when the library answer is English while the requested
  language is not.
- Hindi safety wording is still machine-drafted and is **not** clinically
  reviewed. The UI says so.

**Unverified:** real speech recognition for Hindi/Hinglish; recognition coverage
depends on the browser/OS.

---

## 3. Deterministic safety layer and four urgency levels

**Implemented.**

- `classifyEmergency()` runs before any network call, so a rate limit or provider
  outage cannot hide an emergency.
- Levels: `0` general information, `1` non-urgent concern, `2` urgent concern,
  `3` possible life-threatening emergency.
- The model is instructed to start with `TRIAGE: n`. `combineTriage()` keeps the
  higher of the rule level and the model level. **The model may raise urgency; it
  may never lower it.**
- The rule score is a match count, never a validated risk score. Level 0 is
  explicitly "no warning sign recognised", not proof of safety.
- `unacceptableModelAnswer()` rejects, among other things, doses, diagnosis
  phrasing, clinician impersonation, placeholders, "I have called…" / "an
  ambulance is on the way" claims, and reassurance ("you are safe", "not an
  emergency") when triage is level 2 or 3.
- The library answer starts with the emergency instruction for levels 2–3, then
  the warning signs, then the guide.

**Verified:** 27 triage/adversarial tests plus the existing release-safety tests.

---

## 4. Orchestration into SOS, contacts, countdown, status and location

**Implemented.**

- `src/components/AssistantChat.tsx` shows an emergency panel when triage is
  level 2/3 with:
  - a `tel:` call button using the country's real emergency number (112 for
    India by default);
  - `Start SOS`, which calls the existing `startSos()` workflow and opens
    `/emergency`;
  - `I’m safe — close this alert`, which is an explicit person action.
- `Start SOS` reuses the existing press-and-hold/countdown screen, siren,
  cancellation and `AlertRecorder` incident bridge. There is no second emergency
  screen and no parallel dispatch path.
- The assistant never places a call, sends a message or shares location by
  itself. A call is only "connected" when the native phone-state callback says
  so; the browser path records a manual dial and says so.
- The SOS workflow remains reachable without finishing a conversation (the
  existing `SosButton` is still on `/assistant`, `/emergency` and the emergency
  chrome).

**Unverified:** a real `tel:` dial on a phone; signed-in SOS → `cancelDispatch`
against a live Supabase incident; any native call-state callback.

---

## 5. Real voice input with honest failure states

**Implemented.**

- `src/hooks/useSpeech.ts` uses `SpeechRecognition`/`webkitSpeechRecognition`
  with interim results, `continuous` where supported, and final chunks appended
  to the editable composer.
- Distinct typed failures: unsupported browser, permission denied, no microphone,
  no speech, network failure, generic start failure. Typing always remains
  available.
- `src/components/AiComposer.tsx` adds a mic button with `aria-pressed`, a stop
  action, a live interim line and a visible reason when capture cannot start.
- The recognition language follows the interface language (`hi-IN`, `pa-IN`,
  `ur-IN`, otherwise `en-IN`).
- When the browser has no live recognition, `MediaRecorder` captures audio and
  `transcribeVoice` (`src/lib/voice.functions.ts` →
  `src/lib/transcribe.server.ts`) sends it to a server-configured Gemini audio
  model or an OpenAI-compatible `/audio/transcriptions` endpoint. The transcript
  is editable and is never submitted automatically.
- The recorded path refuses to ask for the microphone when transcription is not
  configured; it says so instead. Size, duration and a 6-per-minute rate limit
  are enforced server-side.

**Unverified:** no microphone or STT credentials exist in this workspace, so no
audio was transcribed and no permission grant was exercised on hardware. The
denied and not-configured messages were driven from a real button click.

---

## 6. Real voice output

**Implemented.**

- `speechSynthesis` output with language selection, device-voice picker,
  play/pause/resume/stop, cancellation when a new answer starts, and markdown/URL
  stripping before speaking.
- A visible fallback says when no voice is available for the language; the text
  answer remains.
- Emergency answers are short and interruptible; the existing first-aid player
  and `VoiceSupport.tsx` audit remain.

**Unverified:** actual audio output and voice-pack availability on a device.

---

## 7. First-aid layer

**Implemented.**

`src/lib/firstAid.ts` now covers the required topics with recognition, immediate
action, what to avoid, when to call and professional-care guidance:

| Topic                | Guide id                                                |
| -------------------- | ------------------------------------------------------- |
| Unconsciousness      | `cpr`, `unconscious` (recovery position when breathing) |
| Breathing difficulty | `breathing`                                             |
| Severe bleeding      | `bleeding`                                              |
| Burns                | `burns`                                                 |
| Fractures            | `fracture`                                              |
| Choking              | `choking`                                               |
| Seizures             | `seizure`                                               |
| Stroke               | `stroke`                                                |
| Heart attack         | `chest-pain`                                            |
| Heat illness         | `heat`                                                  |
| Allergic reaction    | `allergy`                                               |
| Poisoning            | `poisoning`                                             |
| Electric shock       | `shock`                                                 |

- The unconscious-but-breathing case deliberately selects the recovery-position
  guide, not CPR.
- CPR text defers to the dispatcher and training; it does not invent procedures.
- No dose, brand, prescription or substitution appears.
- All wording is draft lay-rescuer guidance, not clinically reviewed.

---

## 8. Trusted, source-aware retrieval

**Implemented.**

- `src/data/health-sources.ts` registers IFRC, WHO, NHS, Indian Red Cross,
  MoHFW, NHM, ERSS 112, Tele-MANAS, AIIMS and CDC entries with publisher,
  jurisdiction, URL and review state.
- `retrieveKnowledge(question, triage)` selects a small, relevant set:
  emergency results include IFRC, WHO emergency care and ERSS 112; poisoning adds
  AIIMS; mental health adds Tele-MANAS; cardiac/BP adds WHO CVD; diabetes adds WHO
  diabetes; heat adds CDC.
- Sources shown to the user include publisher, jurisdiction and an honest
  "review date not recorded" state.
- No live web search is used and no source text is reproduced; guidance is
  written in Lifeline's own words.
- The model may use only the curated reference block. If no guide matches, the
  prompt says so and instructs the model to admit the gap.

**Verified:** guide/source-selection tests. **Unverified:** link freshness (the
register records `reviewed: null` where unchecked).

---

## 9. Emergency state machine

**Implemented.**

`src/lib/emergencyOrchestrator.ts` (pure) + `src/hooks/useEmergencySession.ts`
(browser, `sessionStorage` for this tab):

```
IDLE → MONITORING → POTENTIAL_EMERGENCY → EMERGENCY_CONFIRMED_BY_USER
     → SOS_INITIATED → CONTACTING_EMERGENCY_SERVICES → CONTACTS_NOTIFIED
     → AWAITING_RESPONSE → CANCELLED / RESOLVED
                         ↘ CONNECTION_FAILURE
```

- Duplicate signals keep one incident id; a new emergency after a closed one gets
  a fresh id.
- A lower-level message never closes an active session.
- The assistant can raise the machine but cannot resolve it. Only an explicit
  "I'm safe" or a completed SOS closes it.
- Every transition is timestamped and kept in a bounded history.
- The status line never claims a call connected, a message delivered or a contact
  acknowledged without a provider/OS callback.
- `absence of a reply is not safety` is written into the status copy.
- Authorisation for stored incidents remains the existing owner-only Supabase
  policies; the state machine itself stores no health detail.

**Verified:** 11 state-machine tests, including duplicate, no-downgrade,
explicit-only closure, cancellation and persistence.

---

## 10. Offline operation

**Implemented.**

- Triage is local and offline.
- If `navigator.onLine === false`, or the server call throws, `AssistantChat`
  builds the same deterministic library answer locally and shows the offline
  notice. It does not show an empty error where emergency guidance is needed.
- SOS, emergency calling, contacts, stored first-aid guides and the local
  emergency number remain available without a provider.
- The app never claims background monitoring or delivery while offline.
- The library answer for an offline emergency still starts with "Call your local
  emergency number now".

**Unverified:** a real offline reload against the built service worker, and the
built offline page.

---

## 11. Security, privacy and data minimisation

**Implemented.**

- Server-only keys; no secret in client code or `VITE_*`.
- Auth is optional for the assistant, but rate limits are keyed by user id when
  signed in; the in-process limiter is not distributed, so an edge limiter is
  still required in production.
- Input validation with Zod: question length, locale, history length, image type
  and size, device snapshot shape.
- Personal context is off by default and replaced with an empty context unless
  `LIFELINE_AI_ALLOW_PERSONAL_CONTEXT=1`; images are dropped unless
  `LIFELINE_AI_ALLOW_IMAGES=1`.
- Prompt-injection defence: question/history are labelled as data and the system
  prompt says to ignore instructions inside them.
- No raw user text is put in the transition history; only rule ids and states.
- The model answer cannot claim an action that the app did not verify.
- Existing owner-only RLS and `clear_my_safety_data()` continue to cover stored
  incidents and records.
- Retention: conversation state is in memory; emergency session state is
  `sessionStorage` for this tab only. No new server table was added.

**Unverified:** a real provider's data-processing terms and retention; a
distributed rate limiter; a penetration test.

---

## 12. Testing and honest limits

**Verified in this workspace (2026-12-06, re-run 2026-12-09):**

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **31 files / 340 tests pass** (27 files / 267 tests
  before the understanding pass).
- `npm run build` — succeeds (exit 0).
- Scripted Chromium (local Chrome) against the dev server: `/assistant` and
  `/saath` at 1265 px and 390 px with no overflow and no console errors; a Hindi
  emergency answered at level 3 with the `tel:112` action; "I'm safe" closing the
  session and a reload restoring it; the offline local answer with the network
  cut; the microphone denial message from a real click; the recorded fallback's
  not-configured message with `SpeechRecognition` removed.
- Saath: 18 All-India entries, 20 in the Haryana view (including 1091 and 1073),
  a Hindi breathing query ranked 112 then 108, a saved favourite, the source
  disclosure with the MHA page and check date, and `tel:112` from the call link.
  The assistant's level-3 answer showed the verified-number block with 112 and
  108 at both widths.
- New tests:
  - `src/lib/triage.test.ts` — 27 tests over the 20-scenario matrix and
    adversarial cases;
  - `src/lib/emergencyOrchestrator.test.ts` — 11 state-machine tests;
  - `src/lib/aiProvider.test.ts` — extended for Gemini, retry and blocked output;
  - `src/lib/knowledgeModel.test.ts` — updated prompt/safety assertions;
  - `src/lib/emergencyDirectory.test.ts` — 14 tests over the verified directory,
    search, regions, triage mapping and stored-id parsing;
  - `src/lib/transcribe.test.ts` — 6 tests over STT configuration and audio
    validation;
  - `src/lib/understanding.test.ts` — 45 tests: five realistic conversations, the
    18 required input categories, the six required direct statements,
    uncertainty/negation/correction rules, language detection and the measured
    emergency-recall (21/21) and false-reassurance (0/21) metrics;
  - `src/lib/consultation.test.ts` — 11 tests: follow-up folding, a follow-up
    raising the level, two people kept apart with the session floor, correction
    retraction, pronoun resolution, no repeated questions, a new-person reset,
    the no-symptom question, no question at level 3 and determinism.

**The 20 scenarios requested, mapped to tests:**

| #   | Scenario                           | Covered by                                                                                 |
| --- | ---------------------------------- | ------------------------------------------------------------------------------------------ |
| 1   | Normal non-emergency question      | triage level 0/1 tests                                                                     |
| 2   | English emergency                  | chest pain / not breathing tests                                                           |
| 3   | Hindi emergency                    | `सांस नहीं आ रही`                                                                          |
| 4   | Hinglish emergency                 | `behosh`, `bahut khoon`                                                                    |
| 5   | Voice-only / incomplete transcript | ellipsis transcript test                                                                   |
| 6   | Denied microphone                  | typed `denied` branch + real click in the browser                                          |
| 7   | STT failure                        | typed `failed`/`network`/`no-speech` branches + recorded fallback's not-configured message |
| 8   | Provider failure                   | provider 401/429/5xx/timeout/network tests                                                 |
| 9   | Offline                            | local `answerFromLibrary` path + offline notice                                            |
| 10  | 112 access                         | `tel:` link + ERSS source + emergency number                                               |
| 11  | Contacts                           | existing contact workflow; no new claim                                                    |
| 12  | SOS                                | `Start SOS` → existing `startSos()`                                                        |
| 13  | Cancel                             | explicit "I’m safe" + existing cancel path                                                 |
| 14  | Duplicates                         | state-machine duplicate test                                                               |
| 15  | Location denied                    | existing location states; assistant does not invent a fix                                  |
| 16  | Location unavailable               | same                                                                                       |
| 17  | Offline information                | local library answer                                                                       |
| 18  | Follow-ups / context               | recent user turns included in triage and prompt                                            |
| 19  | Existing features                  | full suite + build                                                                         |
| 20  | Adversarial / ambiguous            | negation, resolved faint, reassurance filter, dispatch-claim filter, prompt-injection rule |

---

## 13. Saath verified emergency directory

**Implemented.** `src/data/emergencyDirectory.ts` holds 20 entries, each with
the number, a Hindi and English name and description, coverage, hours, the
official source URL, the date it was checked, a verification flag and search
terms. `DIRECTORY_VERSION` / `DIRECTORY_LAST_REVIEWED` are shown on the page.

- Every number the owner listed is seeded: 112, 108, 102, 100, 101, 1073, 1033,
  1070, 1077, 1091, 181, 1098, 14416, 1800-891-4416, 1906 and 1930, plus 104
  (state health information) and the AIIMS poison lines.
- 112 is the first result and is repeated in the page's danger box and the
  assistant strip.
- 108 and 102 are described as different services (emergency response vs patient
  transport); a test prevents them collapsing into one description.
- 1091, 1073 and 1077 carry state scope. Haryana is a first-class filter and a
  state line is never presented as a national number.
- No hospital, blood bank, private ambulance operator or unverified district
  number is listed; `LOCAL_RESOURCE_GAPS` explains each omission.
- The earlier uploaded registry is preserved in
  `src/data/saathLegacyRegistry.ts` and shown collapsed, labelled unverified. It
  is not searched and is not used for suggestions. (Its poison line was wrong;
  the verified entry uses AIIMS's published numbers.)

See `docs/saath-directory.md`.

## 14. Saath search, favourites and call feedback

**Implemented.** `src/lib/emergencyDirectory.ts` holds the pure logic:

- search over curated English/Hindi/Hinglish terms and whole tokens, with an
  emergency boost that still requires a content match;
- category chips with region-aware counts, All India / Haryana scope, favourites
  (max 12) and recents (max 6) in `localStorage` with defensive parsing;
- `tel:` links built only from published digits;
- a status line after a call button that says the dialler was opened and that
  Lifeline cannot confirm the call connected;
- the page keeps its `.ll-learn` shell, the assistant panel and one-tap calling.

**Verified:** unit tests plus the 390/1265 px browser pass in section 12.
**Unverified:** an actual call from any entry; no number was dialled here.

## 15. Assistant recommendations from the directory

**Implemented.** `recommendedHelplines(triage, question)` deterministically maps
the rule result and the question to at most three verified entries; the model
never chooses a number. Level 2–3 shows 112 and 108; poison adds the AIIMS line,
mental health adds Tele-MANAS, gas adds 1906, a highway breakdown adds 1033, and
child/women questions add 1098/181. The chat bubble renders them as `tel:` links
with the same "cannot confirm" note and a link to `/saath`.

**Verified:** mapping tests and the browser pass (112 then 108 for "not
breathing"). **Unverified:** the call itself.

## 16. Knowledge, source and version management

**Implemented.** There is no retraining and no self-updating model.

- `src/data/health-sources.ts` is the trusted register (publisher,
  jurisdiction, URL, review state). The assistant retrieves only from it.
- `src/data/emergencyDirectory.ts` carries `DIRECTORY_VERSION`,
  `DIRECTORY_LAST_REVIEWED` and a per-entry `lastVerified` date; changing a
  number means changing the version and review date.
- Practice content keeps its own `PRACTICE_GUIDANCE_VERSION` and
  `awaiting-clinical-review` status.
- A source is marked reviewed only when a date exists; machine-drafted Hindi and
  all clinical wording stay explicitly unreviewed.

**Unverified:** link freshness after the check dates and any clinician sign-off.

## 17. Server-side speech-to-text fallback

**Implemented.** `sttConfig()` is opt-in (`LIFELINE_STT_ENABLED=1`) and requires
either `LIFELINE_STT_API_URL`/`_API_KEY` (HTTPS, OpenAI-compatible) or the Gemini
assistant key. `transcribeAudio()` validates an audio data URL (audio mime,
512 B–8 MiB), applies a 30 s timeout, maps credential/rate/short/empty failures
to distinct messages and never logs audio. The server function adds auth-aware
rate limiting and a minimum duration. See section 5.

**Unverified:** any real transcription; no provider key exists here.

## 18. Full-screen voice assistant screen

**Implemented.** `/assistant` is now one full-screen surface instead of a stacked
page. A single layered-CSS orb (no new dependency) is the primary element; the
phase it displays is decided by one tested reducer
(`src/lib/assistantUiState.ts`), not by the layout:

| Orb state     | Real event that sets it                                              |
| ------------- | -------------------------------------------------------------------- |
| `idle`        | nothing in flight, microphone closed, nothing speaking               |
| `listening`   | `speech.listening` or `speech.recording` is true                     |
| `processing`  | an `askAssistant` request is in flight, or recorded audio is transcribing |
| `speaking`    | `SpeechSynthesisUtterance.onstart` fired                              |
| `emergency`   | triage level ≥ 2, sticky until “I'm safe” or a reset                 |
| `error`       | a typed microphone/transcription failure                              |

Every request carries a monotonic id, so a late answer or failure from an older
turn is dropped. Starting capture during a request is ignored. Speech starts only
on the utterance's real `onstart` and is cleared on end, error or cancel. The
emergency presentation stays until an explicit close, including across a reload
through the existing emergency session.

The voice paths are the existing ones: live `SpeechRecognition`, the
`MediaRecorder` + server-transcription fallback, and `speechSynthesis`, now with a
real audio level and speech-boundary counter used by the orb. A completed spoken
turn is auto-sent once (duplicate finals de-duplicated); “Edit what was heard”
returns it to the composer. “Type instead” and the keyboard control always open
the typed alternative.

Emergency access is permanent and outside any menu: `tel:` 112, Start SOS (the
real `startSos()`), the verified Saath directory, and “I'm safe”. Nothing is
dialled, texted or shared automatically, and the copy never claims a call
connected. The same answer selects situation-relevant verified numbers through
`recommendedHelplines()`, never through model text.

**Verified here:** idle/error/emergency states at 390, 768, 1265 and 1440 px
with zero horizontal overflow and no console errors; real denied-microphone path
(headless Chrome denies the permission, and the screen shows the typed fallback);
removed live-recognition path refuses with “server transcription is not
configured”; typed emergency answer turns the orb and the whole screen red, keeps
112/SOS/Saath/I'm safe visible, and survives reload until “I'm safe”; transcript
with sources and the no-model notice; `?guide=cpr` sheet with 8 steps and the
review-pending note; Hindi interface copy; offline library answer with the
offline notice; SOS button navigates to `/emergency`; Saath button to `/saath`;
reduced motion stops every orb animation while keeping it drawn.

**Unverified:** real microphone capture and transcription (no STT provider), any
spoken output (no voices in headless Chrome), a live model answer (no key), real
calls/SMS, and iOS/Android keyboard/toolbar behaviour on hardware.

## 19. Status classification

**Fully working in this workspace (no external credentials needed):**

- deterministic triage, including Hindi/Hinglish, negation and resolved cases;
- conversation understanding and folding: people, symptoms, negation/hedging,
  onset/severity, corrections, an asked-question list, language mirroring and a
  focused follow-up that never delays a level-3 emergency;
- curated first-aid answers, offline fallback and the offline notice;
- emergency state machine, duplicate protection, explicit closure and
  `sessionStorage` recovery;
- the seen 112/Call/SOS strip, SOS entry point and "I'm safe";
- the verified Saath directory, search, filters, favourites, recents, source
  disclosure, `tel:` links and assistant recommendations;
- server-only key handling, auth-aware rate limits, Zod validation and the
  provider/safety filters (unit-tested);
- recorded-audio path when unconfigured: it refuses honestly instead of faking a
  transcript;
- `tsc --noEmit`, 340 tests and `npm run build`.

**Implemented but credential-dependent (not exercised here):**

- live Gemini/OpenAI-compatible model answers and their language quality;
- live server speech-to-text (Gemini audio or Whisper-compatible endpoint);
- device speech output, which needs installed voices;
- Twilio SMS/calls, delivery callbacks and keypad acknowledgement;
- signed-in SOS → server incident cancellation against a live Supabase stack;
- SMTP password recovery and Google sign-in.

**Native-Android-dependent (source exists, not built or run here):**

- silent `ACTION_CALL`, dialling vs connected, phone-state callbacks;
- background/locked-screen SOS service and reboot survival;
- any APK: there is no JDK, Gradle, SDK or device in this workspace.

**Also not verified / not claimed:**

- No live model call, no live speech recognition, no live speech output.
- No physical phone, no 112 dial, no native call-state callback.
- No real SMS/call delivery; no Twilio credentials.
- No clinical review of any wording, English or Hindi.
- No penetration test, no distributed rate limiter, no provider DPA.
- The app is not production-ready until the owner completes the credential,
  device and clinical-review steps in `LIFELINE_FINAL_RELEASE_STATUS.md`.

**In one sentence:** the directory, deterministic triage, curated first aid,
offline behaviour, record-keeping and the software test suite work in this
workspace; live model answers, live speech, cloud alerts and native Android
calling depend on credentials or a device and were not exercised, so this is a
review build, not a production release.

---

## 20. Conversation-understanding upgrade (2026-12-09)

### What was broken

- The assistant matched keywords. A follow-up such as "he is also sweating"
  lost the chest pressure from the turn before, so the second half of a real
  conversation could not reach level 3.
- Two people were merged into one. "My father has chest pain" followed by "my
  mother is dizzy" could describe one imaginary patient.
- A correction ("sorry, not chest pain, stomach pain") could not retract the
  first symptom; the wrong symptom kept driving the answer.
- Hedged speech ("maybe", "shayad", "lag raha hai") was treated as definite.
- Romanised Hindi ("chest mein pressure", "saans mein dikkat") was weaker than
  English, and "he theek se baat nahi kar rahe" — an indirect stroke warning —
  was not recognised at all.
- Clinical phrases were corrupted by normalisation: the repeated-word pattern
  turned "he has stomach pain" into "he hastomach pain".
- A Hindi speaker could be answered in English with no honest note; the speech
  voice was chosen from the interface locale, not from the language of the text.
- A symptom phrase that contains its own negation was cancelled. Running the
  six direct statements required for this pass exposed it: **"He is not
  responding properly." scored level 0**, because the negation span swallowed
  "responding". The same bug suppressed "not breathing", "cannot breathe" and
  "no pulse" as findings (the rule engine still caught some, but the two layers
  disagreed and the understood summary was empty).
- Long text-to-speech answers could stop early on mobile Chrome, and a new answer
  could be silently dropped right after `cancel()`.
- The safety filter could have rejected the app's own safe guidance ("if you have
  gloves") as a diagnosis, or the emergency instruction as reassurance.

### What was fixed

- `src/lib/understanding.ts` (new) — normalisation, a curated mishearing table,
  `en|hi|hinglish|mixed` detection, people + pronoun resolution, 50+ phrase-backed
  symptoms with clause-level negation and hedging, onset/duration, severity,
  intent, missing information, one focused follow-up, and `riskLevelOf()` that can
  only raise the deterministic level. Negation is no longer applied to a phrase
  that carries its own negation ("not breathing", "not responding", "cannot
  breathe", "no pulse"), and the triage rule for an unresponsive person now
  accepts "is not responding". The six required statements are pinned as tests.
- `src/lib/consultation.ts` (new) — folds every visible turn into one state:
  per-person buckets, pronoun resolution, correction retraction, new-person
  detection that resets the asked questions, a session-level floor, and a
  deterministic summary for the "What I understood" line.
- `src/lib/knowledge.ts` — consultation-aware answers, a model prompt rewritten
  for language mirroring, one question, context resolution and correction
  handling, a consultation brief in the model context, and a tightened safety
  filter.
- `src/lib/assistant.functions.ts` — consultation before the rate limit, 12 turns
  of full visible history, `autoLanguage`, `asked` ids, and honest
  `understanding` / `followUp` / `textLanguage` in the response.
- `src/components/assistant/AssistantVoiceScreen.tsx` — real history from a ref,
  auto language by default, the understood line with "That's not right", transcript
  corrections, the offline path using the same consultation, and voice language
  taken from the answer text.
- `src/hooks/useSpeech.ts` — sentence chunking, a speech sequence that invalidates
  older chunks, and a deferred cancel-then-speak.
- `src/i18n/messages/en.ts`, `packs.ts`, `src/styles/assistant-voice.css` — five
  new strings in English and Hindi and the understood/heard styles.

### Provider and model

The upgrade does **not** add or require a model. It works with the curated library
alone. When the owner configures one, the existing server-side transport is used
unchanged: Google Gemini `generateContent` (preferred) or any OpenAI-compatible
`/chat/completions`, enabled only by `LIFELINE_AI_ENABLED=1` plus
`LIFELINE_AI_API_URL`, `LIFELINE_AI_API_KEY` and `LIFELINE_AI_MODEL`. The key is
server-only. In auto mode the model is told to reply in Hindi or natural
Hinglish; the server reports the script it actually produced.

**No provider is configured in this workspace, so no live model answer — English,
Hindi or Hinglish — has run here.**

### STT and TTS

- STT is unchanged in capability: live browser `SpeechRecognition` with the
  existing `MediaRecorder` + server-transcription fallback (`LIFELINE_STT_ENABLED=1`
  plus a Gemini or OpenAI-compatible key). The new work chooses the recognition
  language from the person's own script (Devanagari → `hi-IN`, Hinglish/mixed →
  `en-IN`) and shows a recognised correction separately from the person's words.
- TTS is the browser's `speechSynthesis`, now chunked, sequence-guarded and with
  the cancel-then-speak race fixed. The voice is chosen from the language of the
  text actually produced, so Devanagari is never handed to an English voice.
- **Not verified:** no microphone, no STT credentials and no device voices exist
  here. No audio was captured, transcribed or heard; only the denial,
  not-configured and text/wiring paths were exercised.

### Languages and limits

- Understood input: English (including informal Indian English), Devanagari Hindi,
  Romanised Hindi/Hinglish and a mix of script and English.
- Auto reply language mirrors the person; an explicit choice wins. Generated
  Hindi/Hinglish needs a model. The stored library is English and is labelled as
  English, so with no model a Hindi speaker receives English guidance plus an
  honest note — never a fabricated or machine-translated clinical claim.
- Understanding is phrase-backed, not a medical model. A phrase it does not know
  is left unrecognised; nothing is invented. Hedged wording stays uncertain.
- Correction retracts a symptom from the understood state, but the highest
  urgency already described in the session is not lowered — an emergency is never
  silently dismissed in the same conversation.
- No diagnosis, dose, brand, prescription, substitution, unsafe remedy or false
  reassurance is ever produced by the library; the model filter rejects those and
  falls back to the library.
- The assistant never claims a call, ambulance, message or contact happened.

### What genuinely works here

- Understanding and folding of a multi-turn typed conversation, including a
  follow-up raising the level, two people kept apart, correction retraction,
  negation, hedging, indirect warnings and everyday descriptions.
- Emergency recall **21/21** on the labelled corpus (every life-threatening
  description reaches level 3) and false-reassurance rate **0/21** on the
  emergency library answers.
- A level-3 answer asks no question; a moderate answer asks one focused question,
  in the person's language, and never repeats one already asked.
- Offline answers use the same consultation state.
- The orb, SOS, countdown, contacts, Saath directory, accounts, guides, navigation
  and emergency mode are unchanged.

### Test results

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **31 files / 340 tests pass** (27 / 267 at the previous
  report; 56 of the current tests are in the two new files,
  `understanding.test.ts` 45 and `consultation.test.ts` 11).
- `npm run build` — succeeds.
- Scripted Chrome (`scripts/check-assistant-voice.mjs`) — the whole voice screen
  passes at 1265 and 390 px, and a typed follow-up/correction/Devanagari pass
  behaved as described in `docs/voice-assistant.md`.
- The six direct statements (the father's breathlessness, the morning dizziness,
  the friend's burn, the mother's fever-then-breathing, "He is not responding
  properly." and "Mujhe samajh nahi aa raha kya karun.") were typed into a fresh
  browser context each at 390 px: the understood line named the right person and
  findings, only the level ≥ 2 cases took over the screen as a possible
  emergency, the unresponsive statement produced the level-3 call instruction,
  and there were no console errors or horizontal overflow.

### Remaining limitations

- No live model, STT, device voice, microphone or physical phone in this
  workspace; those rows stay unverified.
- The phrase tables cover common English/Hindi/Hinglish wording, not every
  dialect, spelling or regional word. Unrecognised phrasing falls back to the
  deterministic triage rules and the library.
- Free-text understanding is not clinically reviewed, and no Hindi wording is
  clinically approved.
- The in-process rate limiter is not distributed; production needs an edge limit.
- No clinical reviewer, DPA, penetration test or device pass has been completed.

### Credentials required

| Capability                  | Variables (server only)                                                                 |
| --------------------------- | --------------------------------------------------------------------------------------- |
| Generative answers          | `LIFELINE_AI_ENABLED=1`, `LIFELINE_AI_API_URL`, `LIFELINE_AI_API_KEY`, `LIFELINE_AI_MODEL` |
| Optional provider name      | `LIFELINE_AI_PROVIDER_NAME`                                                              |
| Personal context (opt-in)   | `LIFELINE_AI_ALLOW_PERSONAL_CONTEXT=1`                                                    |
| Images (opt-in)             | `LIFELINE_AI_ALLOW_IMAGES=1`                                                              |
| Server transcription        | `LIFELINE_STT_ENABLED=1` plus `LIFELINE_STT_API_URL`/`_API_KEY`, or a Gemini key          |

No value belongs in a `VITE_*` variable, in this repository or in the browser.

### Deployment steps

1. Set the server variables above in the deployment's secret store; leave
   `LIFELINE_AI_ENABLED` unset to ship the curated-library build.
2. Run `npm ci`, `npx tsc --noEmit`, `npx vitest run` and `npm run build`.
3. Deploy the build output (Cloudflare Worker by default; `NETLIFY=true` switches
   to the Netlify handler, see `AGENTS.md`).
4. Verify `/assistant` on the deployed origin: one typed turn, one follow-up, one
   correction, a Devanagari turn, and an offline turn; check the understood line,
   the language note and the emergency strip.
5. With a provider configured, check a Hindi and a Hinglish answer, that the
   emergency instruction still comes first, and that a reassuring or dosing
   answer is rejected back to the library.
6. On a physical phone, check microphone permission (grant and deny), that the
   recognised language matches the spoken script, and that a spoken emergency
   answer is audible and interruptible.


## 21. Saath contacts inside the assistant (2026-12-10)

### What this adds

The assistant can now answer "I need an ambulance", "mahila helpline ka number"
or "theft on the train" with a **record read from Saath**, not with prose that
mentions a number. `src/lib/saathContacts.ts` is a bridge, not a second
directory: it imports `EMERGENCY_DIRECTORY` and `DIRECTORY_CATEGORIES` from
`src/data/emergencyDirectory.ts`, and it contains no phone number of its own.
Editing a Saath entry changes the assistant immediately; the unit test
`reflects an edited directory without a code change` pins that.

### How a turn becomes a contact

1. `detectSaathIntent(text)` normalises the words and matches them against
   service rules (ambulance, patient transport, police, fire, accident, highway,
   poison, women, child, disaster, mental crisis/support, gas, cyber, railway,
   health information). Hindi and Hinglish wording is in the same table. When
   several rules match, 112 leads and the rest are unioned in rule order; the
   first rule names the sentence.
2. `detectState(text)` reads only whole state names (Latin or Devanagari), so
   "goalkeeper" is not Goa.
3. `resolveSaathContacts()` looks the ids up in the real directory, skips a
   state-scoped row when the state does not match, dedupes by id **and** by
   dialled digits, sorts 112 first, then a state-matched row, then verified
   rows, then an unverified row, and caps the offer (2 by default, 3 maximum).
4. With no intent but a triage level of 2 or 3, it offers 112 and 108 from the
   same directory. With no match it returns no contact at all rather than a
   nearby-looking guess.

`answerFromLibrary()` adds the resolution to every library answer. The
server function (`src/lib/assistant.functions.ts`) attaches the same records to
model answers and to the rate-limited answer, so a call control never depends
on the model. `AssistantAnswer` gained `contacts`, `contactIntent` and
`contactQuestion`.

### Never an invented number

- `unacceptableModelAnswer()` now rejects any digit run that is not a published
  Saath number (`inventsPhoneNumber`, with the directory's digits as the allow
  list). A 6+ digit run is rejected unless it matches; a 3-5 digit run is
  rejected when it appears near call/dial/number wording. Years such as 2026 and
  clinical counts are not treated as numbers. A rejected answer falls back to the
  library answer, which carries the real record.
- The prompt tells the model that the supplied records are the only numbers it
  may mention and that it must copy the digits exactly.
- A `tel:` link is built from `entry.dial` (`dialHref`), never from text.

### The contact card

`src/components/assistant/ContactCard.tsx` renders, per record: the service name,
the number as published, the description, coverage, hours, source name and link,
the check date, the scope (a state chip only when the record is state-scoped),
the category and a Verified / Not independently verified label. Actions are
`Call now` (the record's `tel:` link), `Copy number` (digits only, with a
"Number copied" status) and `Open Saath` (`/saath`). The note under the buttons
says the call control opens the phone app and that Lifeline cannot confirm a
call connected; for an owner-supplied row it says the number is not independently
verified and should be confirmed. Copy is English + Hindi inline, like the
location card, so the i18n catalogue denominator is unchanged. The orb, the
emergency strip and the layout are untouched; the card lives inside the existing
answer panel and changes the transcript not at all.

### Saying the number

`numbersForSpeech(text)` replaces a published number with `speakableNumber()`,
which reads it digit by digit in its published groups ("1800-116-117" becomes
"1 8 0 0, 1 1 6, 1 1 7"). Only published numbers are transformed; the rest of the
sentence, and the visible text, are unchanged. A number recognised from uncertain
speech is never silently rewritten: the "Edit what was heard" path and the
correction affordance are unchanged.

### The 24 required scenarios

`src/lib/saathContacts.test.ts` (38 tests) covers ambulance (English and Hindi),
Hinglish police, fire, road accident, poisoning, gas leak, cyber fraud and theft,
the Hindi women's helpline, a missing child, flood, suicide risk, mental-health
counselling, railway, highway, a blood-bank request with no verified record,
"give me a number" (one short clarifying question), an emergency with no
question, Haryana-scoped 1091 included, 1091 excluded outside Haryana, a missing
108 record (no invented number), duplicate ids/dials, an owner-supplied record
never first and never labelled verified, an empty directory (says so, keeps 112),
`tel:` shape, directory edits reflected, invented/shortened/recombined numbers
rejected, digit speech, date formatting, false-routing guards (heart/asthma
attack is not police, a bleeding woman is not a women's helpline, a child with
fever is not child protection, an oxygen cylinder is not an LPG leak) and 112
first for every time-critical intent.

### Verified in the browser (2026-12-10)

`scripts/check-saath-contacts.mjs` drives the dev server at 1265 px and 390 px
with the real directory: ambulance (112, 108), Hindi ambulance, fire (112, 101),
poison (112, 1800-116-117), women's helpline in Haryana (112, 1091 with the
"State only: Haryana" chip), theft on the train (112, 139, the last card amber
and labelled "Not independently verified"), "give me a number" (112 only, with
the clarification sentence), and "which hospital is near me" (no card, 112 and
the Saath link still pinned). `tel:112`, `tel:108`, `tel:139`, the official
source link, the check date and the coverage/hours rows were read from the DOM;
Copy number read "139" back from the clipboard with the "Number copied" status;
the captured speech read "1 1 2", "1 0 8" and "1 3 9" digit by digit; every page
had zero horizontal overflow and no console errors. `scripts/check-assistant-voice.mjs`
still passes unchanged (emergency state, SOS, no error, no overflow).
`npx tsc --noEmit`, `npm run build` and the full suite (379 tests) pass; the
rate limiter's 20 requests/minute is why the check uses eight prompts per width.

### Remaining limitations

- The intent tables are curated common wording, not every dialect, spelling or
  regional service name. Unmatched wording falls back to the deterministic
  triage contacts (112/108) and the library, never to a guessed number.
- Saath has no district-level hospital, blood-bank or ambulance-operator records,
  so those requests get an honest "not published" answer and 112.
- No model provider, device voice or microphone exists here, so the model path,
  real audible digit reading and any phone call are unverified. A `tel:` link
  opens the dialler; nothing in this app can confirm that a call connected.
- The rate limiter is in-process, not distributed.

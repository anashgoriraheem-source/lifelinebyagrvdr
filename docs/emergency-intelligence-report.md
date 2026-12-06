# Lifeline emergency-intelligence upgrade — 18-point technical report

Date: 2026-12-06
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

**Verified in this workspace (2026-12-06):**

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **27 files / 267 tests pass**.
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
    validation.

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
- `tsc --noEmit`, 284 tests and `npm run build`.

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

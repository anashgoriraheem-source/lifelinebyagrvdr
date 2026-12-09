# Lifeline — final release status

Last updated: 2026-12-06
Branch: `feature/dual-mode-android-sos`
Baseline commit: `808f922` ("chore: baseline import before dual-mode work")
Release commit: `e6e1d00` ("feat: dual-mode Lifeline with real SOS workflow and Android source")
plus the auth/AI/documentation pass and the emergency-intelligence pass described
below. Nothing has been pushed. Published history has not been rewritten.

This file is the single record of what is finished, what is implemented but
waiting for credentials, and what could not be done in this environment. Every
"done" row below has a command or a browser check behind it; rows without one
are marked as unverified.

---

## 1. What this release contains

Lifeline is one repository with **two separate experiences** that share the
backend, the Supabase project and the deployment config:

| Experience | Routes                                                                                                          | Look                                                            | Chrome            |
| ---------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ----------------- |
| Learning   | `/learn`, `/guide`, `/assistant`, `/practice`, `/account`, `/schedule`, `/terms`, `/preparedness`, `/translate` | Premium black/gold, following `draft UI lifeline.pdf` pages 2–4 | `LearnChrome`     |
| Emergency  | `/emergency`, `/monitor`, `/contacts`, `/alerts`, `/settings`                                                   | Plain high-contrast black/red, large targets, no decoration     | `EmergencyChrome` |
| Chooser    | `/`                                                                                                             | Two doors, no navigation                                        | none              |

`src/lib/mode.ts` decides the mode from the path (`modeForPath()`), `Nav.tsx`
sets `data-mode` on `<html>`, and `mode.test.ts` pins the routing. The original
open-book + graduation-cap logo at `public/brand/lifeline-mark.png` is used
unmodified — it is the PDF crop, not a redrawn or generated asset.

---

## 2. The thirteen requested points

| #   | Requirement                                                                        | Status                                     | Evidence / limit                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Preserve the existing project and working features                                 | **Done**                                   | No migration, API route, table or deploy config was deleted. `npm run build` passes; the existing vitals, contacts, alerts, map, calendar, practice and field-guide surfaces still build and render.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 2   | Two independent experiences with their own dashboards and navigation               | **Done (web)**                             | `LearnChrome` / `EmergencyChrome`, `modeForPath()`, `mode.test.ts`; both modes rendered at 390 px and 1265 px in Edge.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 3   | Premium black/gold learning UI per `draft UI lifeline.pdf`                         | **Done**                                   | `/learn`, `/guide`, `/assistant` rebuilt on the reference layout; design tokens in `src/styles/lifeline.css` (`.ll-learn`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 4   | High-contrast black/red emergency UI, large controls, no decoration                | **Done**                                   | `/emergency`, `/settings`, `EmergencyChrome`; `.ll-em` tokens; no motion or illustration in emergency mode.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 5   | Keep the original logo exactly                                                     | **Done**                                   | `public/brand/lifeline-mark.png` untouched; `BrandMark` does not recolour or replace it. Illustrations are PDF crops, no generated art.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 6   | Press-and-hold SOS; a tap does nothing                                             | **Done**                                   | `PressHoldSos.tsx`, 1.6 s hold for pointer and keyboard; both paths driven in the browser. A quick tap only shows "Keep holding…".                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 7   | Configurable countdown, 15 s default, alarm and vibration, mute without cancelling | **Done (code)**                            | `emergencySession.ts` uses an absolute deadline (never a tick count), clamped 5–60 s. `siren.ts` has independent sound and vibration switches. "Silence alarm" observed without ending the session. Headless browser has no audible output, so the sound itself was not heard.                                                                                                                                                                                                                                                                                                                                                                                                      |
| 8   | Cancel an SOS safely                                                               | **Done**                                   | Cancel shows "SOS cancelled. No call was placed." and now also stops server-side escalation through `AlertRecorder`'s `cancelDispatch`. Copy states that an already-sent message cannot be recalled.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 9   | Real contact-calling workflow with honest results                                  | **Partial — hardware-bound**               | Web opens the dialler and records `manual`; it never reports a call as connected. The native `ACTION_CALL` path and `PHONE_STATE` acknowledgement exist in `android/` but are unbuilt and untested on a device.                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 10  | Real Google sign-in, no fake Google login                                          | **Implemented, awaiting credentials**      | Real Supabase OAuth (`signInWithOAuth`) + PKCE callback at `/auth/callback`. `GET /api/auth/config` probes the provider; with no credentials it returns `google: false` and the button is **disabled with a stated reason**. No fake flow exists anywhere. Setup: `docs/authentication.md`.                                                                                                                                                                                                                                                                                                                                                                                         |
| 11  | Email verification for password accounts                                           | **Implemented, awaiting SMTP**             | `emailRedirectTo` → `/auth/callback`, resend on the verify screen, and an "Email not verified" banner on `/account` with a working resend (`AccountSync` sets `userEmailVerified` from `email_confirmed_at`). The local GoTrue sandbox auto-confirms and has no SMTP, so the mail round-trip is unverified.                                                                                                                                                                                                                                                                                                                                                                         |
| 12  | Real AI assistant through a secure backend, no key in the frontend                 | **Implemented and gated, unverified live** | `src/lib/aiProvider.server.ts` supports Google Gemini `generateContent` (preferred) and OpenAI-compatible `/chat/completions` over HTTPS with a 25 s timeout and one retry for 429/5xx/network failures. The key is read only server-side and never logged or returned. Off unless `LIFELINE_AI_ENABLED=1` plus provider/URL/key/model. Personal context and images each need their own opt-in flag. Deterministic triage (`src/lib/triage.ts`) runs before the model and the model can only raise urgency, never lower it. Failures, blocked output and filtered text fall back to the curated library answer. No provider is configured here, so no live model call has happened. |
| 13  | Every control works; no placeholders                                               | **Done where reachable**                   | Buttons either perform their action or state why they cannot (provider missing, permission denied, no device). No toast-only stubs: CSV export writes a real file, the calendar writes rows, alerts create incidents, the map uses real tiles.                                                                                                                                                                                                                                                                                                                                                                                                                                      |

---

## 3. Classification of every feature

### 3.1 Verified in this environment

| Area                                                                      | What was actually run                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Type check                                                                | `npx tsc --noEmit` — clean                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Unit/integration tests                                                    | `npx vitest run` — **31 files / 340 tests pass**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Production build                                                          | `npm run build` — succeeds, Nitro Cloudflare output                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Lint (changed files)                                                      | `npx eslint` on every file touched in this pass — clean (the repo has older unformatted files; only new/changed files were formatted)                                                                                                                                                                                                                                                                                                                                                                                               |
| Mode routing                                                              | `/`, `/learn`, `/guide`, `/assistant`, `/account`, `/emergency`, `/settings`, `/contacts`, `/monitor`, `/schedule` — correct `data-mode`, no document overflow, no console errors at 390 px and 1265 px                                                                                                                                                                                                                                                                                                                             |
| SOS web flow                                                              | quick tap does nothing; 1.9 s pointer hold and 1.9 s Space hold open the session; countdown ticks; silence does not cancel; cancel reports no call; generic alarm overlay stays suppressed; test mode shows `TEST SOS` and never dials                                                                                                                                                                                                                                                                                              |
| Alert incident path (earlier pass, throwaway account, deleted afterwards) | consent recorded, settings saved, test alert produced one incident + one SMS and one call attempt stored as `Test only — not sent`, blocked reason shown, timeline present; a real SOS press created one non-demo incident with both channels `simulated`; anonymous reads of `alert_events` denied; `/api/alerts/tick` and the Twilio callbacks return 503 without credentials                                                                                                                                                     |
| Assistant without a provider                                              | answers come from the curated library; the UI says no language model is configured; disclaimer present                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Emergency-intelligence layer                                              | deterministic triage levels 0–3 (EN/HI/Hinglish), guide/source selection, emergency session state machine, offline library fallback, mic/TTS wiring and the call/SOS/"I’m safe" controls; unit tests pass. Scripted Chromium run at 1265 px and 390 px: Hindi emergency at level 3 with `tel:112`, "I’m safe" closing the session, reload restoring it, offline local answer with the network cut, microphone denial message, no overflow, no console errors. No live model, granted microphone, speaker or 112 dial was available. |
| Auth error handling                                                       | provider errors mapped to actionable copy; raw provider message behind a disclosure, never shown as success                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Saath verified directory (2026-12-06)                                     | 20 source-backed entries; 18 shown All India and 20 in the Haryana view; every requested number seeded; 108 vs 102 distinct; 112 first; hospital/blood-bank/private-ambulance omissions stated; favourites, recents, source disclosure and `tel:` links exercised at 390 px and 1265 px with no overflow or console errors. No number was called. |
| Directory-backed assistant suggestions                                    | level-3 "not breathing" answer rendered 112 and 108 from the directory at both widths; mapping is unit-tested; the model never chooses a number. |
| Recorded-audio fallback without an STT provider                           | with `SpeechRecognition` removed, the mic button selected the recorder path and showed "server transcription is not configured"; no audio was sent and no transcript invented. |
| Full-screen voice assistant (2026-12-06)                                  | `/assistant` renders one full-screen orb screen with no site chrome. Scripted Chrome at 390/768/1265/1440 px: orb `idle`/`error`/`emergency` from real events, zero horizontal overflow, no console errors; real denied-microphone path shows the typed fallback (headless Chrome denies the prompt); removed live recognition refuses honestly; typed emergency turns the screen red with 112/SOS/Saath/"I'm safe" visible and survives reload until "I'm safe"; transcript with sources and the no-model notice; `?guide=cpr` opens 8 steps; Hindi interface; offline library answer; SOS navigates to `/emergency`, Saath to `/saath`; reduced motion stops animations. No real microphone, STT provider, voice or model answer exists here. |
| Conversation understanding (2026-12-09)                                   | Typed multi-turn run at 1265 px: `my father is dizzy since morning` understood (person, symptom, onset) with one focused follow-up; `he also has pressure in the chest and is sweating` kept the earlier symptom and raised the same person to level 3; `sorry, not chest pressure, he has stomach pain` retracted the corrected symptom in the "What I understood" line; `मेरी माँ को सांस लेने में तकलीफ़ है` understood as mother + breathing difficulty at level 2 with honest English-library copy. Unit metrics: emergency recall 21/21, false-reassurance 0/21 (including 'He is not responding properly.' at level 3). No model, microphone or device voice exists here. |

### 3.2 Implemented, awaiting external configuration

| Item                                    | What is missing                                                                                          | Where the exact steps are                                |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Google sign-in                          | Google Cloud OAuth client + Supabase provider enablement. Without them the button is disabled.           | `docs/authentication.md` §Google sign-in                 |
| Email verification / recovery           | Custom SMTP and "Confirm email" in Supabase. The sandbox has `mailer_autoconfirm` and no SMTP.           | `docs/authentication.md` §Production email configuration |
| Generative assistant                    | `LIFELINE_AI_ENABLED=1`, `LIFELINE_AI_API_URL`, `LIFELINE_AI_API_KEY`, `LIFELINE_AI_MODEL` on the server | `docs/ai-assistant.md`                                   |
| Server speech-to-text fallback          | `LIFELINE_STT_ENABLED=1` plus its own HTTPS endpoint/key or a Gemini assistant key                      | `docs/ai-assistant.md` §Voice                            |
| Automatic SMS / automated calls         | Twilio SID, auth token, sender, public base URL, tick secret, test phone                                 | `AGENTS.md` §Automatic emergency alerts                  |
| Background escalation with no page open | A scheduled job calling `POST /api/alerts/tick` with `x-alert-tick-secret`                               | same                                                     |

### 3.3 Blocked in this environment

| Item                                        | Why                                                                                                                                                                                       |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Android APK/AAB                             | No JDK, no Gradle distribution or wrapper jar, no Android SDK, no `adb`, no Docker on this machine. `android/` is source-complete but never compiled.                                     |
| Any physical-device behaviour               | No phone. Real `ACTION_CALL`, ringing/answered callbacks, keypad acknowledgement, foreground service under screen lock, Doze, reboot, force-stop, vibration and audio are all unverified. |
| A live signed-in SOS → `cancelDispatch` run | No local Supabase/Docker stack and no hosted credentials here, so the cancel-escalation path was typechecked and unit-tested but not driven against a stored incident in this pass.       |
| Live model answers                          | No provider credentials; all provider tests mock `fetch`.                                                                                                                                 |
| Push / PR                                   | Deliberately not done; the branch is local. `AGENTS.md` warns against rewriting published history.                                                                                        |

---

## 4. What changed in this pass (auth + assistant)

### Authentication

- `src/components/SignInPanel.tsx` — Google button only when the probe reports
  the provider; disabled state explains why; email sign-in, registration,
  verification, resend and recovery all wired to the real client.
- `src/routes/auth.callback.tsx` — exchanges the PKCE code, follows a validated
  internal `next`, classifies expired links.
- `src/routes/api/auth/config.ts` — server-side capability probe; returns
  booleans only, never a key.
- `src/components/AccountSync.tsx` — sets `userEmailVerified` from
  `email_confirmed_at`; resets account state on sign-out.
- `src/lib/store.ts` — new `userEmailVerified` field.
- `src/routes/account.tsx` — verified / unverified banner with a working resend.
- `src/i18n/messages/account.ts`, `en.ts`, `packs.ts` — `account.verifiedEmail`,
  `account.unverifiedEmail`, `account.verifyBannerBody` in English and Hindi;
  the overclaiming `chat.unavailable` copy corrected.

### Assistant

- `src/lib/aiProvider.server.ts` — real OpenAI-compatible provider: config
  gate, endpoint normalisation, HTTPS enforcement (localhost exception), bearer
  auth, 25 s timeout, mapping of 401/403/429/5xx/empty/network failures, response
  length cap, key never logged or returned.
- `src/lib/knowledge.ts` — `buildModelContext()` (emergency-first system prompt,
  language, curated guide + sources, unverified records marked) and
  `unacceptableModelAnswer()` (rejects doses, "you have …" diagnosis, clinician
  impersonation, placeholders, very short text).
- `src/lib/assistant.functions.ts` — personal context redacted unless
  `LIFELINE_AI_ALLOW_PERSONAL_CONTEXT=1`; images dropped unless
  `LIFELINE_AI_ALLOW_IMAGES=1`; rejected or failed answers fall back to the
  library answer with the reason stated.

### Emergency-intelligence pass (2026-12-04)

- `src/lib/triage.ts` (new) — deterministic, offline, phrase-backed triage for
  English, Hindi and Hinglish; levels 0–3; negation/resolution handling; guide
  and source selection; `combineTriage()` never lets the model lower the level.
- `src/lib/emergencyOrchestrator.ts` (new) — pure emergency state machine with
  duplicate protection, timestamps, bounded history, explicit-only closure and a
  connection-failure state.
- `src/hooks/useEmergencySession.ts` (new) — browser mirror persisted in
  `sessionStorage` for the tab.
- `src/lib/knowledge.ts` — library answers now carry triage, warning signs,
  urgency-first copy and category sources; the model prompt supplies the triage
  level and requires `TRIAGE: n`; the output filter also rejects reassurance and
  dispatch claims in a possible emergency.
- `src/lib/aiProvider.server.ts` — Gemini `generateContent` adapter alongside the
  OpenAI-compatible one; one retry for 429/5xx/network; blocked-output handling.
- `src/lib/firstAid.ts` — added the recovery-position guide for an unresponsive
  person who is breathing, and a fracture guide; the guide set now covers every
  topic the report lists.
- `src/data/health-sources.ts` — added ERSS 112, NHM, WHO emergency care, NHS
  first aid and CDC emergency sources.
- `src/hooks/useSpeech.ts` — interim/continuous recognition, distinct
  permission/microphone/no-speech/network failures, markdown stripping for TTS.
- `src/components/AiComposer.tsx` — mic button, live interim text and a visible
  reason when capture cannot start.
- `src/components/AssistantChat.tsx` — urgency badge, call/Start SOS/"I’m safe"
  controls, emergency session panel, guide link, offline deterministic answer.
- `src/routes/assistant.tsx` — mounts the conversational assistant above the
  local guide search; copy no longer claims that chat is device-only.
- `.env.example`, `docs/ai-assistant.md` and
  `docs/emergency-intelligence-report.md` — provider, voice, triage,
  orchestration, security and test documentation.

### Saath verified directory and voice fallback (2026-12-06)

- `src/data/emergencyDirectory.ts` (new) — 20 entries, each with Hindi/English
  copy, coverage, hours, official source URL, check date, verification flag,
  state scope and search terms; `DIRECTORY_VERSION` / `DIRECTORY_LAST_REVIEWED`.
  Seeds every number the owner listed; 108 and 102 are distinct; 1091/1073/1077
  are state-scoped; hospitals, blood banks and private ambulances are absent with
  a stated reason.
- `src/data/saathLegacyRegistry.ts` (new) — the earlier uploaded registry,
  preserved byte for byte and surfaced only in a collapsed **unverified**
  section. It is not searched and not used for suggestions.
- `src/lib/emergencyDirectory.ts` (new) — pure search/ranking, region and
  category filters, favourites/recents helpers and the deterministic
  triage→verified-number mapping used by the assistant.
- `src/routes/saath.tsx` — rebuilt in place: verified/unverified badges,
  category chips with region-aware counts, All India/Haryana, favourites,
  recently opened, source + last-checked disclosure, one-tap `tel:` calling and
  honest call feedback. Keeps the `.ll-learn` shell and the assistant panel.
- `src/components/AssistantChat.tsx` — verified-number recommendation block in
  urgent answers (112/108/poison/mental health/highway/child/women/gas), built
  from the directory, never from model text.
- `src/hooks/useSpeech.ts` — live recognition retained; `MediaRecorder` +
  server STT fallback added. New typed states (`recording`, `transcribing`,
  insecure page, too short, not configured, transcription failed).
- `src/lib/transcribe.server.ts`, `src/lib/voice.functions.ts` (new) — opt-in
  Gemini audio or OpenAI-compatible `/audio/transcriptions`, HTTPS only, size,
  duration and rate limits, no audio logging.
- `src/i18n/messages/en.ts`, `packs.ts` — new assistant labels and voice states.
- `.env.example` — `LIFELINE_STT_*` template, off by default.
- `docs/saath-directory.md` (new), `docs/ai-assistant.md` and
  `docs/emergency-intelligence-report.md` (now 18 points) updated.

### Full-screen voice assistant (2026-12-06)

- `src/components/assistant/AssistantVoiceScreen.tsx` (new) — the whole screen:
  reducer wiring, real voice/typed turns, answer card, transcript sheet, guide
  sheet, emergency row, composer, language selector and headers.
- `src/components/assistant/AssistantOrb.tsx` (new) — memoised layered-CSS orb;
  six states selected by `data-state`, audio level and one-shot event flashes.
- `src/lib/assistantUiState.ts` + `assistantUiState.test.ts` (new) — the only
  phase machine: real-event transitions, monotonic request ids, stale-answer and
  stale-failure rejection, sticky emergency and explicit reset (12 tests).
- `src/lib/assistantVoiceCopy.ts` + `assistantVoiceCopy.test.ts` (new) — error
  mapping and sentence-safe excerpts (5 tests).
- `src/styles/assistant-voice.css` (new) — scoped `.av-*` design: navy/teal orb,
  medical red emergency state, amber error state, sheets, phone/short-screen
  layout and reduced motion.
- `src/routes/assistant.tsx` — renders the screen instead of the stacked page;
  validates `?guide=` and clears it on close.
- `src/components/Nav.tsx` — hides site chrome on `/assistant` only.
- `src/hooks/useSpeech.ts` — real microphone `level` (Web Audio analyser), speech
  `beat` (`onboundary`) and interim `activity`; one speech completion path so a
  cancelled utterance cannot leave the orb claiming to speak.
- `src/routes/__root.tsx` — viewport `interactive-widget=resizes-content` so the
  on-screen keyboard resizes this screen instead of covering the composer.
- `src/i18n/messages/en.ts`, `packs.ts` — ~40 `av.*` keys in English and Hindi.
- `scripts/check-assistant-voice.mjs` (new) — the Playwright check described in
  row 3.1 and `docs/voice-assistant.md`.
- `docs/voice-assistant.md` (new), `docs/ai-assistant.md`,
  `docs/emergency-intelligence-report.md` — design, verification and limits.

### Conversation understanding and language mirroring (2026-12-09)

- `src/lib/understanding.ts` + `understanding.test.ts` (new) — per-turn
  normalisation, curated mishearing fixes, `en|hi|hinglish|mixed` detection,
  people/pronoun resolution, phrase-backed symptoms with clause-level negation and
  hedging, onset/severity, intent, missing information, one focused follow-up,
  summary and a risk level that can only raise triage. 45 tests, including the 18
  required input categories and the measured recall/false-reassurance metrics.
- `src/lib/consultation.ts` + `consultation.test.ts` (new) — folds the visible
  conversation into per-person state, resolves pronouns, retracts corrected
  symptoms, resets questions when the person changes, keeps a session floor and
  is deterministic for the offline path. 11 tests.
- `src/lib/knowledge.ts` — consultation-aware library answers and the "So far"
  line; model prompt rewritten for language mirroring, one question at the end,
  context resolution and correction handling; consultation brief in the model
  context; stricter, more precise reassurance/diagnosis filter.
- `src/lib/assistant.functions.ts` — consultation before the rate limit; 12 turns
  of visible history; `autoLanguage`; `asked` ids; honest `understanding`,
  `followUp` and `textLanguage`; library `languageFallback` follows the reply
  language.
- `src/components/assistant/AssistantVoiceScreen.tsx` — history from a ref, auto
  language option and default, "What I understood" line with "That's not right",
  transcript "Recognised as", offline consultation, speech language from the
  answer text.
- `src/hooks/useSpeech.ts` — sentence chunking, speech-sequence invalidation and
  the deferred cancel-then-speak fix.
- `src/components/AssistantChat.tsx` — TTS language from the answer text.
- `src/lib/triage.ts` — Hindi postfix negation ("chest pain nahi hai").
- `src/i18n/messages/en.ts`, `packs.ts`, `src/styles/assistant-voice.css` — five
  new strings in English and Hindi and the understood/heard styles.
- `docs/ai-assistant.md`, `docs/voice-assistant.md`,
  `docs/emergency-intelligence-report.md` (new §20) — design, verification and
  limits.

### Documentation

- `docs/authentication.md` — exact Google OAuth and SMTP setup, troubleshooting,
  and an explicit "what is not verified" section.
- `docs/ai-assistant.md` — provider variables, request shape, safety behaviour,
  tests, and the clinical-review requirement.
- `AGENTS.md` — assistant section updated to describe the optional gated model
  instead of "curated only".

### Files touched (this pass)

```
AGENTS.md
src/components/AccountSync.tsx
src/i18n/messages/account.ts
src/i18n/messages/en.ts
src/i18n/messages/packs.ts
src/lib/aiProvider.server.ts
src/lib/assistant.functions.ts
src/lib/knowledge.ts
src/lib/store.ts
src/routes/account.tsx
docs/ai-assistant.md            (new)
docs/authentication.md          (new)
src/lib/aiProvider.test.ts      (new)
src/lib/knowledgeModel.test.ts  (new)
LIFELINE_FINAL_RELEASE_STATUS.md (new, this file)
```

The dual-mode, SOS, settings, native bridge, Android source and earlier docs
landed in `e6e1d00`; see `LIFELINE_DEVELOPMENT_STATUS.md` for that list.

---

## 5. Test coverage added

- `src/lib/aiProvider.test.ts` — disabled unless the flag is exactly `1`;
  endpoint normalisation; HTTPS enforcement with the localhost exception; flags
  default false; bearer header, model and body; 401/403, 429, 5xx, empty,
  timeout and network-error mapping; no key leakage; response cap.
- `src/lib/knowledgeModel.test.ts` — prompt contains the safety rules, language,
  guide and sources; no invented personal data; supplied records marked
  unverified; filter accepts ordinary first-aid text and rejects doses,
  diagnosis, impersonation and placeholders.
- `src/lib/mode.test.ts` — mode routing, including `/schedule` as learning.
- `src/lib/triage.test.ts` — the 20-scenario matrix plus adversarial cases:
  normal, English/Hindi/Hinglish emergencies, incomplete voice transcript,
  negation, resolved faint, self-harm, gas, choking, anaphylaxis, burns, electric
  shock, heat, poisoning, level combination, model triage parsing, guide/source
  selection and the safety filter.
- `src/lib/emergencyOrchestrator.test.ts` — duplicate signals, no downgrade,
  explicit-only closure, a fresh incident after cancellation, SOS/dial/contact
  walk, contact failure, connection loss/restoration, out-of-order events,
  truthful status lines and persistence.

- `src/lib/assistantUiState.test.ts` — idle → listening → processing → answer;
  starting to listen during a request is ignored; an older answer or failure is
  dropped; emergency is sticky; speech only starts after an answer and cannot
  return an emergency to idle; error dismissal and reset.
- `src/lib/assistantVoiceCopy.test.ts` — every `VoiceError` maps to one kind and
  one message key; excerpts strip markdown, never cut a word, prefer a sentence
  boundary and only add an ellipsis when one is needed.
- `src/lib/understanding.test.ts` — five realistic conversations, the 18 required
  input categories, negation/hedging/correction, language detection, and measured
  emergency recall (21/21) and false-reassurance (0/21).
- `src/lib/consultation.test.ts` — follow-up context, two people kept apart, a
  correction retraction, pronoun resolution, no repeated questions, a new-person
  reset and offline determinism.

Suite total after this pass: **31 files / 340 tests, all passing.**

---

## 6. Honest limitations

- A web page cannot dial silently or observe call state. The UI says so and
  never reports a call as connected; public emergency numbers are never dialled
  automatically and are shown for a manual `tel:` tap.
- Without the Android foreground service, closing the tab ends the session. No
  code can survive force-stop, reboot, Doze or no signal; `docs/android-native.md`
  lists each.
- Automatic SMS/calls are not configured here. Test mode stores the attempt as
  `simulated` / `Test only — not sent` and never contacts a real number.
- The rate limiter is in-process and ignores spoofable forwarded IPs; a
  production deployment needs an edge limiter as well.
- The assistant filter is a conservative backstop, not clinical review. Enabling
  generative answers in a real product needs a named clinical reviewer and a
  data-processing agreement.
- No live model call, microphone capture, speech output or 112 dial was exercised
  here. Voice recognition coverage depends on the browser/OS, and a headless
  browser legitimately reports no voices. The triage rules are conservative
  starting values, not calibrated on a device or reviewed by a clinician.
- The emergency state machine is browser-local (`sessionStorage`) unless the
  existing signed-in incident workflow is used; it is not a durable medical
  record and does not replace the Supabase incident rows.
- The app is not clinically reviewed. The Hindi pack is machine-drafted and the
  language picker says so. Surfaces outside the catalogue (home copy, readings
  detail, emergency overlay) are still English-only.
- No smartwatch, HealthKit or Health Connect claims were added.

---

## 7. What a release owner must do next

1. **Supabase / Google** — follow `docs/authentication.md`: create the Google
   OAuth client, enable the provider, set Site URL and redirect URLs, then
   confirm `GET /api/auth/config` reports `"google": true` and a real Google
   account signs in.
2. **SMTP** — configure custom SMTP and enable "Confirm email"; sign up with a
   real address and open the confirmation link.
3. **AI (optional)** — set the server variables in `.env.example`
   (`LIFELINE_AI_ENABLED=1`, `LIFELINE_AI_PROVIDER=gemini`,
   `LIFELINE_AI_API_URL`, `LIFELINE_AI_API_KEY`, `LIFELINE_AI_MODEL`), decide on
   the personal-context and image flags, and have a clinician review the
   generated output before enabling it for the public. Then run one live call
   with a real question and confirm the `TRIAGE:` line, the fallback path and
   the rate limit.
4. **Twilio** — supply the credentials and a test destination, then run a test
   alert and a real SOS to that number.
5. **Scheduler** — add a cron/job that calls `POST /api/alerts/tick` so
   escalation continues with no browser open.
6. **Android** — on a machine with JDK 17, Android SDK 35 and Gradle 8.11.1:
   install the Capacitor packages, point `capacitor.config.json` at the deployed
   https app, `npx cap sync android`, `gradle wrapper --gradle-version 8.11.1`,
   `./gradlew assembleDebug`, then verify on a phone in this order: runtime
   permissions, test-mode SOS (must not dial), real SOS to a test number,
   ringing/answered callbacks, escalation, screen lock and Doze.
7. **Deploy** — the branch is local. Push only after the checks above, and do not
   rewrite history that Lovable has already published.

Until steps 1–6 are completed, treat Google sign-in, email verification, live
model answers, live SMS/calls and every Android row as **awaiting configuration
or unverified**, not as working.

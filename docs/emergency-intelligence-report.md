# Lifeline emergency-intelligence upgrade — 12-point technical report

Date: 2026-12-04
Scope: the assistant, emergency detection, SOS orchestration, voice, first-aid
library, sources, offline behaviour, security and tests.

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

**Unverified:** no microphone exists in the preview/headless browser. Permission
grant, denial and real recognition were not exercised on hardware.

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

**Verified in this workspace (2026-12-04):**

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **25 files / 247 tests pass**.
- `npm run build` — succeeds (exit 0).
- A scripted Chromium pass against the dev server: `/assistant` at 1265 px and
  390 px with no overflow and no console errors; a Hindi emergency answered at
  level 3 with the `tel:112` action; "I'm safe" closing the session and a reload
  restoring it; the offline local answer with the network cut; and the microphone
  denial message from a real click.
- New tests:
  - `src/lib/triage.test.ts` — 27 tests over the 20-scenario matrix and
    adversarial cases;
  - `src/lib/emergencyOrchestrator.test.ts` — 11 state-machine tests;
  - `src/lib/aiProvider.test.ts` — extended for Gemini, retry and blocked output;
  - `src/lib/knowledgeModel.test.ts` — updated prompt/safety assertions.

**The 20 scenarios requested, mapped to tests:**

| #   | Scenario                           | Covered by                                                                                 |
| --- | ---------------------------------- | ------------------------------------------------------------------------------------------ |
| 1   | Normal non-emergency question      | triage level 0/1 tests                                                                     |
| 2   | English emergency                  | chest pain / not breathing tests                                                           |
| 3   | Hindi emergency                    | `सांस नहीं आ रही`                                                                          |
| 4   | Hinglish emergency                 | `behosh`, `bahut khoon`                                                                    |
| 5   | Voice-only / incomplete transcript | ellipsis transcript test                                                                   |
| 6   | Denied microphone                  | typed `denied` branch + UI copy (not driven)                                               |
| 7   | STT failure                        | typed `failed`/`network`/`no-speech` branches                                              |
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

**Not verified / not claimed:**

- No live model call, no live speech recognition, no live speech output.
- No physical phone, no 112 dial, no native call-state callback.
- No real SMS/call delivery; no Twilio credentials.
- No clinical review of any wording, English or Hindi.
- No penetration test, no distributed rate limiter, no provider DPA.
- The app is not production-ready until the owner completes the credential,
  device and clinical-review steps in `LIFELINE_FINAL_RELEASE_STATUS.md`.

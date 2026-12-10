# Emergency assistant, model provider and voice

The assistant is a **server-mediated** feature. The browser never holds a model
key and never calls a model endpoint directly.

```
AssistantVoiceScreen.tsx (and AssistantChat.tsx on /saath)
  → buildConsultation()          src/lib/consultation.ts     (deterministic, offline)
      → understand()             src/lib/understanding.ts    (people, symptoms, language)
  → askAssistant()               src/lib/assistant.functions.ts
      → loadContext()            profile/contacts/incidents (only with consent)
      → retrieveKnowledge()      curated guides + source ids
      → aiProviderConfig()       src/lib/aiProvider.server.ts   (server only)
      → callChatModel()          Gemini generateContent or OpenAI-compatible
      → splitModelTriage()       the model may raise, never lower, the level
      → unacceptableModelAnswer() safety filter
  → curated library answer       fallback whenever anything fails
  → answerFromLibrary()          same deterministic answer when offline
```

## Default state: no model, curated answers only

`aiProviderConfig()` returns `null` unless the owner sets
`LIFELINE_AI_ENABLED=1` **and** supplies a complete provider, key and model. In
that state:

- the chat answers from Lifeline's curated first-aid library and the versioned
  knowledge base;
- the UI shows that no language model is configured;
- every answer carries the "not clinically reviewed" limitation;
- no health record or image leaves the server.

This is the state of the current workspace. **No provider credentials are
configured, so generative answers are not available and have not been tested
against a live service.**

## Enabling a provider (manual, server-only)

Set these in the deployment's server environment (never in `VITE_*` variables):

| Variable                             | Required | Meaning                                                                                                                                                                                                                                   |
| ------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LIFELINE_AI_ENABLED`                | yes      | Must be exactly `1`. A key alone never enables the model.                                                                                                                                                                                 |
| `LIFELINE_AI_PROVIDER`               | no       | `gemini` (preferred) or `openai-compatible` (default).                                                                                                                                                                                    |
| `LIFELINE_AI_API_URL`                | yes      | Gemini: the `…/v1beta` base, a `models/…` path, or a full `:generateContent` URL. OpenAI-compatible: a base URL such as `https://api.openai.com/v1`, or a full `…/chat/completions` URL. HTTPS required; plain HTTP only for `localhost`. |
| `LIFELINE_AI_API_KEY`                | yes      | Gemini API key or bearer key. Read only in `aiProvider.server.ts`; never logged or returned.                                                                                                                                              |
| `LIFELINE_AI_MODEL`                  | yes      | Model identifier accepted by that endpoint, e.g. `gemini-2.5-flash`.                                                                                                                                                                      |
| `LIFELINE_AI_PROVIDER_NAME`          | no       | Display name shown in status copy, e.g. `Google Gemini`.                                                                                                                                                                                  |
| `LIFELINE_AI_ALLOW_PERSONAL_CONTEXT` | no       | `1` includes the self-reported profile (name, age, blood type, conditions, allergies, medications) in the prompt. Off by default.                                                                                                         |
| `LIFELINE_AI_ALLOW_IMAGES`           | no       | `1` transmits an attached image. Off by default; medical images are sensitive.                                                                                                                                                            |

Gemini is called with `x-goog-api-key` and the `generateContent` shape:

```json
{
  "systemInstruction": { "parts": [{ "text": "…" }] },
  "contents": [{ "role": "user", "parts": [{ "text": "…" }] }],
  "generationConfig": { "temperature": 0.2, "maxOutputTokens": 700 }
}
```

and `candidates[0].content.parts[].text` is read back. A `promptFeedback.blockReason`
or `finishReason` of `SAFETY`/`PROHIBITED_CONTENT` is treated as a safety refusal
and falls back to the library; it is never shown as a model answer.

OpenAI-compatible endpoints must accept the chat-completions shape and return
`choices[0].message.content` (string or text parts). Other shapes are reported as
"empty answer" and the library answer is used.

## Deterministic triage, not a model guess

`src/lib/triage.ts` is the safety floor. It is phrase-backed, offline and cheap,
and runs before any network call, so a rate limit or provider outage cannot hide
an emergency.

| Level | Label                               | Meaning                                                         |
| ----- | ----------------------------------- | --------------------------------------------------------------- |
| 0     | General information                 | No warning-sign rule matched. **Not proof of safety.**          |
| 1     | Non-urgent concern                  | A symptom that should be watched or discussed with a clinician. |
| 2     | Urgent concern                      | Needs urgent medical attention now.                             |
| 3     | Possible life-threatening emergency | Call the local emergency number now.                            |

Rules cover unconsciousness, not breathing, choking, chest pain/heart attack,
stroke signs, severe bleeding, burns/airway burns, fractures, seizures, severe
allergic reaction, poisoning/overdose, heat stroke, electric shock, drowning,
fainting, low/high blood sugar, very high blood pressure, panic, falls, self-harm
and fire/gas. English, Hindi (Devanagari) and Hinglish phrases are included;
negation ("no chest pain", "dard nahi") and resolution ("fainted but is awake
now") are handled conservatively.

The model is asked to begin with `TRIAGE: n`. `combineTriage()` keeps the higher
of the rule level and the model level. **The model may raise urgency; it may
never lower it.** The score is a count of matched rules and is never presented as
a validated clinical risk score.

## Conversation understanding (added 2026-12-09)

Matching a sentence to a guide is not understanding. `src/lib/understanding.ts`
and `src/lib/consultation.ts` sit between the words and the answer:

```
visible turns + the new question
  → buildConsultation()   src/lib/consultation.ts
      → understand()      src/lib/understanding.ts   (per turn)
          → normalise, correct, detect language
          → people + pronoun resolution
          → symptoms (negation, hedging, everyday words)
          → onset, severity, intent
          → missing information and one focused question
          → riskLevelOf()          raises the triage floor only
  → consultation.triage   combineTriage(session floor, person's own words)
  → answer / model context / follow-up question
```

What it handles, all unit-tested:

- **Register and speech.** Fillers ("woh", "actually", "yaar"), stutters
  ("my my", "very very"), bracketed noise, ellipses and incomplete sentences.
  Repeated-word collapsing matches whole words only, because a looser pattern
  earlier turned "he has stomach pain" into "he hastomach pain".
- **Mishearings.** A small curated table of unambiguous ones ("hart attack" →
  "heart attack", "chakar" → "chakkar", "sans lene mein" → "saans lene mein").
  The original words are kept and shown; the correction is displayed separately
  ("Recognised as: …") and the person can edit it.
- **People.** "papa/pita/abba/appa", "mummy/maa/ammi", children, partners,
  friends, relatives and "someone" are distinct. A pronoun resolves to the
  active person only; a new named person starts a new bucket and resets the
  asked-question list.
- **Symptoms.** Phrase-backed, English + Devanagari + Romanised Hindi, including
  indirect descriptions ("kuch serious ho raha hai", "theek se baat nahi kar
  rahe") that are urgent without a symptom name. Specific findings absorb the
  generic ones (chest pressure removes "pain"; severe bleeding removes
  "bleeding").
- **Negation and hedging.** Negation is span-based to the clause end, so "no
  fever but chest pain" keeps the chest pain and "chest pain nahi hai" cancels
  it. A symptomatic phrase that contains its own negation ("not breathing",
  "not responding", "cannot breathe", "no pulse") is not cancelled by it. A
  hedge ("maybe", "shayad", "lag raha hai") keeps the symptom `uncertain`; it is
  never upgraded.
- **Timeline and severity.** Onset ("abhi", "kal se", "subah se", "3 din",
  "kuch minute") and mild/moderate/severe wording, kept as stated.
- **Corrections.** "sorry, not chest pain, he has stomach pain" retracts the
  chest pain from the person's symptom list and keeps the new finding. The
  conversation's highest urgency is **not** lowered by a retraction: an
  emergency already described is never silently dismissed within the session.
- **One useful question.** Missing information is ranked: with no symptom at
  all the only question is "what happened"; with a critical finding the
  question is consciousness/breathing; a burn gets a size question; a moderate
  report gets one warning-sign screening question. Level 3 asks nothing, because
  the next action is the emergency call. A question already asked is never
  repeated.
- **Risk floor.** `riskLevelOf()` treats chest pain/pressure with breathlessness,
  sweating, palpitations, vomiting or dizziness as a possible heart attack
  (level 3), and seizure, one-sided weakness, slurred speech, vomiting blood and
  similar as level 3 on their own. It is combined with `classifyEmergency()` and
  can only raise the level.

The consultation folds every visible turn, so "he is also sweating" keeps the
chest pressure from two turns earlier, and two different people's symptoms never
combine into one emergency. The same fold runs on the server (before the rate
limit, so an emergency can never be blocked) and in the browser for the offline
answer.

## Language mirroring

`detectInputLanguage()` reports `en`, `hi` (Devanagari), `hinglish` (Romanised
Hindi) or `mixed`. The voice screen defaults to **Auto — match my language**:
the reply language follows the person's own words, while an explicit language
choice always wins. This only chooses the language of *generated* text — the
stored first-aid library is English and is labelled as English, so a Hindi
speaker with no model configured gets the English guide plus an explicit
language fallback note, never a machine-translated one. The microphone listens
in `hi-IN` for Devanagari and `en-IN` for Hinglish/mixed, which is what Indian
English and Romanised Hindi recognition use.

## Emergency state machine

`src/lib/emergencyOrchestrator.ts` holds the pure transitions and
`src/hooks/useEmergencySession.ts` mirrors them in the browser, persisted in
`sessionStorage` for this tab.

```
IDLE → MONITORING → POTENTIAL_EMERGENCY → EMERGENCY_CONFIRMED_BY_USER
     → SOS_INITIATED → CONTACTING_EMERGENCY_SERVICES → CONTACTS_NOTIFIED
     → AWAITING_RESPONSE → CANCELLED / RESOLVED
                         ↘ CONNECTION_FAILURE
```

- Duplicate signals keep the same incident id; a new emergency after a closed one
  gets a fresh id.
- A lower-level message never closes an active session.
- The assistant can raise the machine but **cannot mark it resolved**. Only an
  explicit "I'm safe" or a completed SOS workflow closes it.
- The status line never says a call connected, a message was delivered or a
  contact acknowledged unless the provider/OS callback said so.
- `Start SOS` calls the existing `startSos()` workflow and opens `/emergency`.
  The assistant does not place calls or send messages by itself.
- The emergency strip above the conversation always carries the emergency call
  link (112 for India), `Start SOS` and "I'm safe", so those actions stay on
  screen even when the answer text is scrolled. An urgent answer opens at its own
  warning box rather than at the end of a long first-aid text.

## Safety behaviour

- **Emergency first.** Triage runs before any model call. Level 2 and 3 answers
  begin with a call-emergency instruction and set `escalate`.
- **No diagnosis or prescribing.** The system prompt forbids diagnosis, doses,
  medicine selection, substitution, clinician impersonation, invented sources
  and claims that a call/message was made. `unacceptableModelAnswer()` rejects
  doses (`mg`, `ml`, tablets/pills), "you have …" diagnosis phrasing, clinician
  impersonation, placeholders, dispatch claims ("I have called…", "an ambulance
  is on the way") and reassurance ("you are safe", "not an emergency") when the
  triage level is 2 or 3.
- **Prompt-injection defence.** Question and history are labelled as data, and
  the system prompt says to ignore instructions inside them. Personal records are
  only included when the owner enabled that transmission.
- **Curated grounding.** The model receives only the matching first-aid guide,
  its steps, the triage result and the curated source list. If no guide matches,
  the prompt says so and instructs the model to admit the gap.
- **No records by default.** `AssistantChat` sends `device: undefined`. Even a
  direct API caller cannot inject personal data into the prompt unless
  `LIFELINE_AI_ALLOW_PERSONAL_CONTEXT=1`; otherwise the server substitutes an
  empty context. Images are dropped unless `LIFELINE_AI_ALLOW_IMAGES=1`.
- **Rate limit.** 20 questions per minute per signed-in user, and one shared
  anonymous bucket. `src/lib/rateLimit.server.ts` is an in-process limiter, not a
  distributed one; production should also apply an edge rate limit.
- **Failure is visible.** Timeout (25 s), HTTP 401/403/429/5xx, network failure,
  empty or filtered output all produce a stated limitation and the library
  answer. One retry is attempted for 429, 5xx and network failures; a timeout or
  rejected credential is not retried.
- **Offline is first class.** If the browser reports offline, or the server call
  fails, `AssistantChat` builds the same deterministic library answer locally.
  SOS, emergency calling, contacts and the first-aid library remain available.
- **Disclaimer.** Model answers are labelled "Machine-generated text. Not
  reviewed by a clinician." (plus a language note when not English).

## Voice

`src/hooks/useSpeech.ts` wraps the browser Web Speech APIs and adds a
server-side transcription fallback. `src/components/assistant/AssistantVoiceScreen.tsx`
is the full-screen voice experience that uses it; `AssistantChat.tsx` keeps the
inline panel used on `/saath`. The voice screen's states, controls and
verification are described in `docs/voice-assistant.md`.

- **Input, live.** `SpeechRecognition`/`webkitSpeechRecognition` with interim
  results, `continuous` where supported, and final chunks appended to the
  editable composer. A denied permission, missing microphone, no-speech, network
  failure and unsupported browser each get a distinct typed message. Typing
  always remains available.
- **Input, recorded fallback.** When the browser has no live recognition
  (`SpeechRecognition` is absent, as in Firefox and some Safari builds), the
  microphone button records with `MediaRecorder` and sends the audio to
  `transcribeVoice` (`src/lib/voice.functions.ts`, `src/lib/transcribe.server.ts`).
  That function is rate limited (6 recordings a minute), caps size (8 MiB) and
  duration, and requires `LIFELINE_STT_ENABLED=1` plus either its own
  OpenAI-compatible endpoint or a Gemini assistant key. Gemini audio input is
  preferred; any `/audio/transcriptions` endpoint works for Whisper-style
  providers. The inline panel puts the transcript in the editable composer and
  sends nothing automatically; the voice screen treats a completed spoken turn
  as the question and auto-sends it, leaving "Edit what was heard" beside the
  playback controls. A live recognition final delivered twice is de-duplicated
  so one spoken turn cannot become two messages.
- **Honest failures.** Not configured, too short, insecure page, rejected key,
  provider busy, no speech and network failure are separate messages. The app
  never fabricates a transcript; recording without a configured provider says so
  before it asks for microphone access.
- **Output.** `speechSynthesis` with language selection, play/pause/resume/stop,
  a visible "no voice on this device" fallback, and cancellation when a new
  answer is spoken. Emergency answers are short and can be interrupted at any
  time. The voice screen starts speech only on the utterance's real `onstart`
  and clears it on end, error or cancel, so a silent browser cannot leave the orb
  claiming to speak.
- **Limits.** A headless browser reports no voices and cannot grant microphone
  access; that is a device limitation, not a claim that voice works. Recognition
  language coverage depends on the browser/OS or the configured STT model, not on
  Lifeline.

## Verified directory suggestions

`recommendedHelplines(triage, question)` in `src/lib/emergencyDirectory.ts` maps
a triage result to at most three entries from the verified Saath directory. The
language model never supplies a number. Level 2–3 answers show 112 and the
emergency ambulance; a question mentioning poison, mental health, gas, a highway,
a woman or a child adds the matching service. Each suggestion is a `tel:` link
and the block says Lifeline cannot confirm the call connected. See
`docs/saath-directory.md`.

### Contact records in the answer (2026-12-10)

`src/lib/saathContacts.ts` turns a natural request ("I need an ambulance",
"mahila helpline ka number", "theft on the train") into records read from the
same directory, and `answerFromLibrary()` attaches them to `AssistantAnswer.contacts`.
The screen renders each record as a card (name, published number, description,
coverage, hours, source link, check date, scope, verified label, Call now, Copy
number, Open Saath). 112 leads, a state-matched record outranks the national one,
an owner-supplied row is shown last and labelled "Not independently verified",
and a missing record produces no number at all. The model may explain the record
but cannot introduce a number: `inventsPhoneNumber()` rejects any digit run that
is not published in Saath. Speech reads published numbers digit by digit with
`numbersForSpeech()`; the visible text is unchanged. See section 21 of
`docs/emergency-intelligence-report.md` and `scripts/check-saath-contacts.mjs`.

## Tests

`src/lib/triage.test.ts` covers the 20-scenario matrix and adversarial cases:
ordinary questions, English/Hindi/Hinglish emergencies, incomplete voice
transcripts, negation, resolved faints, follow-up context, self-harm, gas, choking,
anaphylaxis, burns, electric shock, heat, poisoning, level combination, model
triage parsing, guide/source selection and the safety filter.

`src/lib/emergencyOrchestrator.test.ts` covers duplicate signals, no downgrade,
explicit-only closure, a fresh incident after cancellation, the SOS/dial/contact
walk, contact failure, connection loss/restoration, out-of-order events,
truthfulness of status lines and session persistence.

`src/lib/aiProvider.test.ts` (mocked `fetch`, no network):

- disabled unless `LIFELINE_AI_ENABLED=1`; a complete key set alone is not enough;
- endpoint normalisation and HTTPS enforcement (localhost exception);
- Gemini endpoint building and `x-goog-api-key`/system-instruction body;
- personal-context and image flags default to false;
- bearer header, model and request body;
- 401/403, 429, 5xx, empty, blocked, timeout and network-error mapping without
  leaking the key;
- response length cap and one-retry behaviour.

`src/lib/knowledgeModel.test.ts`:

- the prompt contains the safety rules, language, curated guide and sources;
- no personal data is invented when none is supplied;
- supplied records are marked unverified;
- the filter accepts ordinary first-aid text and rejects doses, diagnosis,
  impersonation and placeholders.

`src/lib/understanding.test.ts` (new, 45 tests) covers five realistic
conversations (Hinglish chest pressure, hesitant cannot-stand, rushed burn,
indirect "not talking properly", mixed-language fever then breathing trouble),
the 18 required input categories, uncertainty/negation/correction rules and two
measured metrics over a labelled corpus:

- **emergency recall** — 21 of 21 life-threatening descriptions reach level 3
  (100%);
- **false-reassurance rate** — 0 of 21 emergency library answers contain a
  reassurance phrase, and the same reassurance filter rejects a reassuring model
  answer at level 2/3. The filter is checked against the app's own emergency
  guidance so it cannot reject safe text ("if you have gloves" is not a
  diagnosis; "I cannot confirm that you are safe" is not reassurance).
- urgent descriptions reach at least level 2, routine questions are not escalated
  to level 3, and no question is added to a level-3 answer.

`src/lib/consultation.test.ts` (new, 11 tests) covers one person across a
follow-up, a follow-up that raises the level, two people kept apart with the
session floor retained, correction retraction, pronoun resolution, asked-question
suppression, a new person resetting the question set, the no-symptom "what
happened" question, no question at level 3, empty/assistant-only history, and
determinism for the offline path.

## Verified in a local browser (2026-12-04)

Scripted Chromium run against the dev server (not the preview pane), no provider
configured:

- `/assistant` at 1265 px and 390 px: no horizontal overflow, no console errors.
- A Hindi emergency (`मेरी माँ को सांस नहीं आ रही है`) produced the level 3 badge,
  the "This may be life-threatening" box, the `tel:112` link, `Start SOS` and
  "I'm safe" from the curated library path.
- On a 390 px viewport the emergency strip stayed visible with the call link and
  SOS, and the urgent answer opened at its warning box instead of under the fixed
  header.
- "I'm safe" closed the session (`CANCELLED`), removed the strip, and a reload
  restored an active session from `sessionStorage`.
- With the network cut, the same question was answered locally with the offline
  notice and the emergency instruction first.
- Clicking the microphone in a browser with no granted permission showed
  "Microphone access was denied. You can still type your question."

## Verified in a local browser (2026-12-06, verified directory + recorded fallback)

Scripted Chromium (local Chrome via `playwright-core`) against the dev server, no
AI or STT provider configured:

- `/saath` at 1265 px and 390 px: 18 All-India entries, no horizontal overflow,
  no console errors; the Haryana switch shows 20 entries including 1091 and 1073;
  searching `मेरी माँ को सांस नहीं आ रही है` returns 112 and 108 in that order;
  a favourite wrote `["erss-112"]`; the source disclosure shows the MHA page and
  "Last checked: 6 Dec 2026"; the call link is `tel:112`.
- A level-3 question on `/assistant` rendered the "Verified emergency numbers"
  block with `tel:112` and `tel:108`, plus the existing 112/dial/SOS strip, at
  both widths with no overflow or console errors.
- With `SpeechRecognition` removed (the Firefox/Safari case) the microphone
  button selects the recording fallback and shows: "This browser cannot transcribe
  speech live, and server transcription is not configured. Type your question."
  No recording was sent and no transcript was invented.

## Verified in a local browser (2026-12-09, conversation understanding)

Scripted Chromium (local Chrome via `playwright-core`) against the dev server,
no AI or STT provider configured, typed turns only:

- `my father is dizzy since morning` → level-1 answer, the "What I understood"
  line reads *your father · dizziness · started within hours*, and the focused
  follow-up question is offered once.
- `he also has pressure in the chest and is sweating` → the same father, the
  earlier dizziness kept, and the level rises to 3 with the emergency
  instruction first. The understood line becomes
  *your father · dizziness, chest pressure, sweating · started within hours*.
- `sorry, not chest pressure, he has stomach pain` → chest pressure is removed
  from the understood line and stomach pain added; the transcript shows why.
- `मेरी माँ को सांस लेने में तकलीफ़ है` → mother and breathing difficulty are
  understood, level 2; the library text is English and the language-fallback
  note is honest about it.
- The existing `scripts/check-assistant-voice.mjs` pass still succeeds at 1265
  and 390 px: idle/voice-fallback/emergency/reload/"I'm safe", transcript with the
  no-model notice, `?guide=cpr`, Hindi interface, offline answer and reduced
  motion, with zero horizontal overflow and no console errors.
- Each of the six required direct statements, typed into a fresh browser context
  at 390 px so no sticky emergency carried over, with no console errors and no
  horizontal overflow:

  | Statement | Understood line | Screen |
  | --- | --- | --- |
  | `Mere papa ko saans lene mein dikkat ho rahi hai.` | your father · breathing difficulty | possible emergency |
  | `Actually I have been feeling dizzy since morning.` | you · dizziness · started within hours | not an emergency; library answer |
  | `Jaldi batao, mere dost ka haath jal gaya.` | your friend · a burn | possible emergency |
  | `Mummy ko fever tha, but abhi suddenly breathing problem ho rahi hai.` | your mother · breathing difficulty, fever · started suddenly | possible emergency |
  | `He is not responding properly.` | unconscious or unresponsive | possible emergency, "Call your local emergency number now" |
  | `Mujhe samajh nahi aa raha kya karun.` | you | not an emergency; asks what happened |

  The fifth row is the regression that this pass fixed: before the negation fix it
  scored level 0 and would have answered a non-emergency.

`npx tsc --noEmit` clean, `npx vitest run` **31 files / 340 tests pass**,
`npm run build` succeeds.

## Not verified

- Any live model call: no provider is configured in this workspace.
- Model quality, latency and language fidelity.
- Real microphone capture and real speech recognition beyond the denial and
  not-configured paths. No audio was transcribed here, by the browser or the
  server; no STT credentials exist in this workspace.
- Real speech output: the headless browser reports no voices; the fallback copy is
  shown instead.
- The 112 call link opening a real dialler on a physical phone; this workspace
  has no device, so no number in the directory was called.
- That a provider's output cannot cause harm in every case. The filter is a
  conservative backstop, **not** clinical review. Enabling generative answers in
  a real product requires a named clinical reviewer and a data-processing
  agreement; the owner makes that decision explicitly with the flags above.

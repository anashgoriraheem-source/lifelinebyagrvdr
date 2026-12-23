# Lifeline AI: grounded medical knowledge, bilingual adaptive answers

Lifeline AI (`/assistant`, and the Saath panel's chat) answers from two
layers, in this order of trust:

1. **Deterministic safety layer** (always first): `src/lib/triage.ts`
   phrase-backed emergency classification (English, Hindi, Hinglish),
   `src/lib/understanding.ts` conversation understanding, and the
   consultation state in `src/lib/consultation.ts`. The safety floor is
   never lowered by any later layer.
2. **Grounded knowledge layer**: `src/lib/medicalKnowledge.ts` builds a
   deterministic index over the repository's own content and retrieves the
   most relevant chunks for each question. The library answer composer in
   `src/lib/knowledge.ts` (`answerFromLibrary`) weaves those chunks into
   adaptive answers; when a model provider is configured, the same
   retrieved reference is placed in the model prompt
   (`buildModelContext`) instead of the old guide-only reference.

There is **no model configured in this workspace** (`LIFELINE_AI_ENABLED`
and provider keys are absent), so the library path is the live path here
and is what the tests pin. Enabling a model changes only the wording
layer: retrieval, triage, the output safety filter
(`unacceptableModelAnswer`), Saath numbers (directory records only) and
the library fallback all stay in force.

## Knowledge sources ingested

| Source | Records | Notes |
| --- | --- | --- |
| Academy lessons (`src/data/academy/`, 64 lessons) | ~384 chunks (summary, science, symptoms, care, terms, scenario per lesson) | Bilingual en/hi text; each chunk carries lesson source ids, domain id, emergency flag |
| 34 domains (`v3/domains.ts`) | 34 chunks | Includes honestly-labelled planned topics |
| Anatomy (`v2/anatomy.ts`) | 25 organs | Structure, functions, conditions, warnings |
| Glossary (`src/lib/academyGlossary.ts`) | 240+ terms | Core dictionary + per-lesson terms |
| Case studies (`v3/cases.ts`) | 8 cases | Intro, debrief, professional-next |
| First-aid guides (`src/lib/firstAid.ts`) | 20 guides | English draft only — flagged by empty Hindi text, never machine-translated here |
| Supplied handbook Release 1, Module 1 | 6 chunks | Foundations only (1.1–1.14 paraphrased in Lifeline's words). Modules 2–26 are **not written** in the supplied file and are not claimed. Source id `lifeline-handbook-m1` in the shared registry, checked 2026-12-23 |

Every chunk carries: id, kind, bilingual title/text, lesson/domain links,
source ids (resolved against `HEALTH_SOURCES`), tags, emergency relevance,
`requiresProfessional` for diagnosis/treatment/symptom content, review
status (`awaiting-clinical-review`) and content version
(`ACADEMY_CONTENT_VERSION`, currently `2026.12.4`; handbook chunks carry
`handbook-2026.12.23-r1`).

## Retrieval

`searchKnowledge(query)` is local and deterministic: phrase and token
scoring over title/tags/text with title and tag boosts, stop-word removal,
a relative-score floor (one strong match is not buried), and Hinglish
alias expansion (e.g. "saans lene mein dikkat" → breathing/asthma,
"bp high" → blood pressure/hypertension, "gurde" → kidney,
"bouhar/bukhar" → fever). No embeddings service, no network, no storage:
the index is built in-process from repository content, so it works offline
and in the client-local fallback composer too. Semantic/vector search is
**not** implemented — see Limitations.

## Adaptive answers

`groundedAnswerText` (in `medicalKnowledge.ts`) composes by situation:

- **Emergency (triage ≥ 2):** existing urgency line first, then at most a
  short "Immediate warning signs" line from the retrieved lesson. No
  lecture, no questionnaire before safety information.
- **Educational (triage ≤ 1):** lesson summary + plain explanation +
  definition + urgent-care signs, in the requested reply language.
- **Stop-medicine intent:** feeling normal means the medicine is working;
  do not stop/change without the prescriber.
- **Detox-cure claim intent:** corrected explicitly; stopping prescribed
  treatment for detox/herb claims is named as dangerous.
- **Diagnosis-demand intent:** refused honestly (many conditions share
  symptoms), with general information and warning signs instead.
- **Report-explain intent:** grounded in the lab-report lessons; ranges,
  patterns, trends and clinician context, never a self-diagnosis.

Hindi requests are answered from the Hindi lesson text
(`textLanguage: "hi"`, so speech synthesis picks a Hindi voice where the
device has one); Hinglish follows the auto-language path
(`replyLanguageFor`) and keeps the person's mix. English first-aid guide
text stays English and is labelled as such — Hindi safety translations of
the guides have not been approved and are never fabricated here.

## Safety mechanisms (unchanged, now extended)

- Triage floor: model may raise, never lower (`combineTriage`).
- Output filter rejects diagnoses, doses, medicine instructions,
  reassurance in emergencies, invented phone numbers, and claims that a
  call/message was sent; rejection falls back to the library answer.
- Saath numbers come only from the verified directory records; the model
  may mention only retrieved records, copied exactly.
- Rate limit 20/min per user/IP on the server path; rate-limited answers
  still carry Saath contacts and emergency escalation.
- Personal health context reaches a model only when the deployment sets
  `LIFELINE_AI_ALLOW_PERSONAL_CONTEXT=1`; images only with
  `LIFELINE_AI_ALLOW_IMAGES=1`. No conversation text is stored by this
  layer; nothing is logged with question content in this change.
- Emergency UI (`/emergency`, SOS, press-and-hold) is a separate surface
  and is untouched. The assistant never places calls; `tel:` controls
  open the dialler and the copy says Lifeline cannot confirm connection.

## Verification

`src/lib/medicalKnowledge.test.ts` (23 tests) pins: index ingestion counts
and metadata, retrieval for anatomy/physiology/disease/report/lesson
queries in English, Hindi and Hinglish, the Phase-13 example behaviours
(stop-medicine, detox cure, diagnosis demand, CBC report, emergency
escalation, simpler-lesson explanation), source resolution for every
chunk, and the no-fabrication fallback (unknown gibberish returns no
hits). Existing suites (`understanding`, `triage`, `consultation`,
`knowledgeModel`, `academy`) pass unchanged together with the grounded
changes. Browser verification: `scripts/check-assistant-voice.mjs` and
the assistant sections of `scripts/check-academy.mjs`.

## Limitations (honest)

- **No live model tested:** no provider credentials exist in this
  workspace, so generative answers and the grounded prompt were verified
  by unit tests and type checks, not by a live endorsed completion.
- **Retrieval is lexical, not semantic:** phrase/token scoring with
  curated Hinglish aliases; no embedding index. Unusual phrasings fall
  back to the curated guide answer or the stated limitation.
- **Handbook is Module 1 only:** Release 1 explicitly leaves Modules
  2–26 unwritten; nothing here claims otherwise. Its Module 1 concepts
  overlap existing Academy lessons and are ingested as an additional
  labelled source, paraphrased.
- **First-aid guides remain English-draft:** Hindi answers ground in
  Academy lesson Hindi text; guide steps themselves are not translated
  in this change.
- **131 sources in the registry are link-only** with `reviewed: null`
  except the handbook entry; lesson citations resolve to that registry,
  and answers never invent citations beyond it.
- Progress-aware tailoring ("what did I learn") is answered from
  retrieved lessons; per-user completed-lesson filtering is not part of
  the assistant request today and is not claimed.

## Enabling a model (deployment)

Set server-only env (see `docs/ai-assistant.md`): `LIFELINE_AI_ENABLED=1`,
`LIFELINE_AI_PROVIDER` (`gemini` or `openai-compatible`),
`LIFELINE_AI_API_URL`, `LIFELINE_AI_API_KEY`, `LIFELINE_AI_MODEL`, and
optionally `LIFELINE_AI_ALLOW_PERSONAL_CONTEXT=1` /
`LIFELINE_AI_ALLOW_IMAGES=1` (both default off). Keys stay server-side;
the retrieved reference, safety filter and library fallback apply
identically with or without a provider.

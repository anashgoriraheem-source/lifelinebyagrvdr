# Learning assistant and model provider

The assistant is a **server-mediated** feature. The browser never holds a model
key and never calls a model endpoint directly.

```
AssistantChat.tsx
  → askAssistant()            src/lib/assistant.functions.ts
      → detectEmergency()     src/lib/knowledge.ts
      → retrieveKnowledge()   curated guides + sources
      → aiProviderConfig()    src/lib/aiProvider.server.ts   (server only)
      → callChatModel()       OpenAI-compatible HTTP call    (server only)
      → unacceptableModelAnswer()  safety filter
  → curated library answer    fallback whenever anything fails
```

## Default state: no model, curated answers only

`aiProviderConfig()` returns `null` unless the owner sets
`LIFELINE_AI_ENABLED=1` **and** supplies a complete endpoint, key and model. In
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

| Variable | Required | Meaning |
| --- | --- | --- |
| `LIFELINE_AI_ENABLED` | yes | Must be exactly `1`. A key alone never enables the model. |
| `LIFELINE_AI_API_URL` | yes | Base URL such as `https://api.openai.com/v1`, or a full `…/chat/completions` URL. HTTPS required; plain HTTP only for `localhost`. |
| `LIFELINE_AI_API_KEY` | yes | Bearer key. Read only in `aiProvider.server.ts`; never logged or returned. |
| `LIFELINE_AI_MODEL` | yes | Model identifier accepted by that endpoint. |
| `LIFELINE_AI_PROVIDER_NAME` | no | Display name shown in status copy, e.g. `Example AI`. |
| `LIFELINE_AI_ALLOW_PERSONAL_CONTEXT` | no | `1` includes the self-reported profile (name, age, blood type, conditions, allergies, medications) in the prompt. Off by default. |
| `LIFELINE_AI_ALLOW_IMAGES` | no | `1` transmits an attached image. Off by default; medical images are sensitive. |

The endpoint must accept the OpenAI chat-completions shape:

```json
{ "model": "…", "messages": [ … ], "temperature": 0.2, "max_tokens": 700 }
```

and return `choices[0].message.content` (string or text parts). Other shapes are
reported as "empty answer" and the library answer is used.

## Safety behaviour

- **Emergency first.** `detectEmergency()` runs before any model call. A
  recognised urgent phrase prepends "CALL YOUR LOCAL EMERGENCY NUMBER NOW" to
  the answer and sets `escalate`.
- **No diagnosis or prescribing.** The system prompt forbids diagnosis, doses,
  medicine selection, substitution, clinician impersonation and invented
  sources. `unacceptableModelAnswer()` additionally rejects text containing
  doses (`mg`, `ml`, tablets/pills), "you have …" diagnosis phrasing, clinician
  impersonation, placeholders and very short answers. A rejected answer falls
  back to the curated library answer with the reason stated.
- **Curated grounding.** The model receives only the matching first-aid guide,
  its steps, and the curated source list. If no guide matches, the prompt says so
  and instructs the model to admit the gap.
- **No records by default.** `AssistantChat` sends `device: undefined`. Even a
  direct API caller cannot inject personal data into the prompt unless
  `LIFELINE_AI_ALLOW_PERSONAL_CONTEXT=1`; otherwise the server substitutes an
  empty context. Images are dropped unless `LIFELINE_AI_ALLOW_IMAGES=1`.
- **Rate limit.** 20 questions per minute per signed-in user, and one shared
  anonymous bucket. `src/lib/rateLimit.server.ts` is an in-process limiter, not a
  distributed one; production should also apply an edge rate limit.
- **Failure is visible.** Timeout (25 s), HTTP 401/403/429/5xx, network failure,
  empty or filtered output all produce a stated limitation and the library
  answer. No failure is reported as a successful model answer.
- **Disclaimer.** Model answers are labelled "Machine-generated text. Not
  reviewed by a clinician." (plus a language note when not English).

## Tests

`src/lib/aiProvider.test.ts` (mocked `fetch`, no network):

- disabled unless `LIFELINE_AI_ENABLED=1`; a complete key set alone is not enough;
- endpoint normalisation and HTTPS enforcement (localhost exception);
- personal-context and image flags default to false;
- bearer header, model and request body;
- 401/403, 429, 5xx, empty, timeout and network-error mapping without leaking the key;
- response length cap.

`src/lib/knowledgeModel.test.ts`:

- the prompt contains the safety rules, language, curated guide and sources;
- no personal data is invented when none is supplied;
- supplied records are marked unverified;
- the filter accepts ordinary first-aid text and rejects doses, diagnosis,
  impersonation and placeholders.

## Not verified

- Any live model call: no provider is configured in this workspace.
- Model quality, latency and language fidelity.
- That a provider's output cannot cause harm in every case. The filter is a
  conservative backstop, **not** clinical review. Enabling generative answers in
  a real product requires a named clinical reviewer and a data-processing
  agreement; the owner makes that decision explicitly with the flags above.

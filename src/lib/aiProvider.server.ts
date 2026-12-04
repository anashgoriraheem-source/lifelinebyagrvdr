/**
 * Server-only model provider for Lifeline's assistant.
 *
 * Opt-in at three levels:
 *  1. `LIFELINE_AI_ENABLED=1` — an explicit owner decision, not inferred from a
 *     key being present.
 *  2. a complete provider + key + model configuration;
 *  3. separate flags for personal context and images, both off by default.
 *
 * Two transports are supported behind one interface:
 *  - `gemini`              Google Gemini `generateContent` (preferred)
 *  - `openai-compatible`   any `/chat/completions` endpoint
 *
 * The key is read only here, on the server, and is never logged or returned.
 * Without a complete configuration `aiProviderConfig()` returns null and the
 * assistant answers from the curated library with a stated limitation.
 *
 * Safety boundaries live with the caller (`knowledge.ts`, `triage.ts`,
 * `assistant.functions.ts`): no diagnosis, no prescribing, no doses, emergency
 * escalation first, and a fallback to the reviewed library answer when the
 * model output fails the filter or the provider fails.
 */
export type AiProviderKind = "openai-compatible" | "gemini";

export interface AiProviderConfig {
  kind: AiProviderKind;
  /** Display name only; never includes the key or the URL. */
  name: string;
  endpoint: string;
  apiKey: string;
  model: string;
  /** Personal health records/contacts may be included in the prompt. */
  allowPersonalContext: boolean;
  /** An attached image may be transmitted. */
  allowImages: boolean;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content:
    | string
    | Array<{ type: "text"; text: string } | { type: "image_url"; image_url: { url: string } }>;
}

const MAX_RESPONSE_CHARS = 8000;
const REQUEST_TIMEOUT_MS = 25_000;
const RETRY_DELAY_MS = 400;
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";

function env(name: string): string {
  const value = process.env[name];
  return typeof value === "string" ? value.trim() : "";
}

function flag(name: string): boolean {
  return env(name) === "1";
}

function isLocalHost(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

/**
 * A base URL (`https://host/v1`) or a full chat-completions URL. Plain HTTP is
 * accepted only for a local development server, so a key is never sent in clear
 * text to a remote host.
 */
function normaliseOpenAiEndpoint(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && !(url.protocol === "http:" && isLocalHost(url.hostname)))
    return null;
  url.hash = "";
  url.search = "";
  const path = url.pathname.replace(/\/+$/, "");
  url.pathname = /\/chat\/completions$/.test(path) ? path : `${path}/chat/completions`;
  return url.toString();
}

/**
 * Accepts the Gemini base (`https://…/v1beta`), a `models/…` path, or a full
 * `:generateContent` URL. A custom host is allowed for proxies.
 */
function normaliseGeminiEndpoint(raw: string, model: string): string | null {
  if (!raw) {
    if (!model) return null;
    return `${GEMINI_BASE}/models/${model.replace(/^models\//, "")}:generateContent`;
  }
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && !(url.protocol === "http:" && isLocalHost(url.hostname)))
    return null;
  url.hash = "";
  const path = url.pathname.replace(/\/+$/, "");
  if (/:generateContent$/.test(path)) return url.toString();
  const modelId = model.replace(/^models\//, "");
  if (/\/models\/[^/]+$/.test(path)) return `${url.origin}${path}:generateContent`;
  if (/\/v1(beta)?\d*$/.test(path) || path.endsWith("/v1beta")) {
    return `${url.origin}${path}/models/${modelId}:generateContent`;
  }
  return `${url.origin}${path}/models/${modelId}:generateContent`;
}

export function aiProviderConfig(): AiProviderConfig | null {
  if (!flag("LIFELINE_AI_ENABLED")) return null;
  const apiKey = env("LIFELINE_AI_API_KEY");
  const model = env("LIFELINE_AI_MODEL");
  if (!apiKey || !model) return null;

  const requested = env("LIFELINE_AI_PROVIDER").toLowerCase();
  const gemini = requested === "gemini" || requested === "google" || requested === "google-gemini";

  if (gemini) {
    const endpoint = normaliseGeminiEndpoint(env("LIFELINE_AI_API_URL"), model);
    if (!endpoint) return null;
    return {
      kind: "gemini",
      name: env("LIFELINE_AI_PROVIDER_NAME") || "Google Gemini",
      endpoint,
      apiKey,
      model,
      allowPersonalContext: flag("LIFELINE_AI_ALLOW_PERSONAL_CONTEXT"),
      allowImages: flag("LIFELINE_AI_ALLOW_IMAGES"),
    };
  }

  const endpoint = normaliseOpenAiEndpoint(env("LIFELINE_AI_API_URL"));
  if (!endpoint) return null;
  return {
    kind: "openai-compatible",
    name: env("LIFELINE_AI_PROVIDER_NAME") || "OpenAI-compatible provider",
    endpoint,
    apiKey,
    model,
    allowPersonalContext: flag("LIFELINE_AI_ALLOW_PERSONAL_CONTEXT"),
    allowImages: flag("LIFELINE_AI_ALLOW_IMAGES"),
  };
}

interface CompletionResponse {
  choices?: Array<{
    message?: { content?: unknown };
    text?: unknown;
  }>;
}

/** Accepts the common OpenAI-compatible content shapes, nothing else. */
function readOpenAiText(payload: CompletionResponse): string | null {
  const choice = payload.choices?.[0];
  const content = choice?.message?.content ?? choice?.text;
  if (typeof content === "string") return content.trim() || null;
  if (Array.isArray(content)) {
    const text = content
      .map((part) =>
        part && typeof part === "object" && "text" in part && typeof part.text === "string"
          ? part.text
          : "",
      )
      .join("")
      .trim();
    return text || null;
  }
  return null;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  promptFeedback?: { blockReason?: string };
}

function readGeminiText(payload: GeminiResponse): { text: string | null; blocked: boolean } {
  if (payload.promptFeedback?.blockReason) return { text: null, blocked: true };
  const candidate = payload.candidates?.[0];
  if (candidate?.finishReason === "SAFETY" || candidate?.finishReason === "PROHIBITED_CONTENT") {
    return { text: null, blocked: true };
  }
  const text = (candidate?.content?.parts ?? [])
    .map((part) => (typeof part.text === "string" ? part.text : ""))
    .join("")
    .trim();
  return { text: text || null, blocked: false };
}

function openAiBody(messages: ChatMessage[], config: AiProviderConfig) {
  return {
    model: config.model,
    messages,
    temperature: 0.2,
    max_tokens: 700,
    stream: false,
  };
}

type GeminiPart = { text: string } | { inlineData: { mimeType: string; data: string } };

function toGemini(messages: ChatMessage[]) {
  const system = messages
    .filter((message) => message.role === "system")
    .map((message) => (typeof message.content === "string" ? message.content : ""))
    .join("\n\n");
  const contents: Array<{ role: "user" | "model"; parts: GeminiPart[] }> = [];

  for (const message of messages) {
    if (message.role === "system") continue;
    const parts: GeminiPart[] = [];
    if (typeof message.content === "string") {
      parts.push({ text: message.content });
    } else {
      for (const part of message.content) {
        if (part.type === "text") parts.push({ text: part.text });
        else {
          const match = /^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i.exec(part.image_url.url);
          if (match) parts.push({ inlineData: { mimeType: match[1], data: match[2] } });
        }
      }
    }
    if (!parts.length) continue;
    contents.push({ role: message.role === "assistant" ? "model" : "user", parts });
  }
  return {
    systemInstruction: system ? { parts: [{ text: system }] } : undefined,
    contents,
    generationConfig: { temperature: 0.2, maxOutputTokens: 700 },
  };
}

function statusReason(status: number, provider: string): string {
  if (status === 401 || status === 403)
    return "The model service rejected its configured credentials.";
  if (status === 404) return "The configured model or endpoint was not found.";
  if (status === 429) return "The model service is rate-limiting requests. Try again shortly.";
  if (status === 400 || status === 422)
    return "The model service rejected the request configuration.";
  return `The model service returned an error (${status}).`;
}

function retryable(status: number) {
  return status === 429 || status >= 500;
}

async function requestOnce(
  messages: ChatMessage[],
  config: AiProviderConfig,
): Promise<{ ok: boolean; text?: string; error?: string; retryable?: boolean }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const headers: Record<string, string> = {
      "content-type": "application/json",
      accept: "application/json",
    };
    let body: unknown;
    if (config.kind === "gemini") {
      headers["x-goog-api-key"] = config.apiKey;
      body = toGemini(messages);
    } else {
      headers.authorization = `Bearer ${config.apiKey}`;
      body = openAiBody(messages, config);
    }

    const response = await fetch(config.endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        error: statusReason(response.status, config.name),
        retryable: retryable(response.status),
      };
    }

    const payload = (await response.json()) as CompletionResponse & GeminiResponse;
    if (config.kind === "gemini") {
      const parsed = readGeminiText(payload);
      if (parsed.blocked)
        return {
          ok: false,
          error: "The model service blocked this answer for safety reasons.",
        };
      if (!parsed.text) return { ok: false, error: "The model service returned an empty answer." };
      return { ok: true, text: parsed.text.slice(0, MAX_RESPONSE_CHARS) };
    }

    const text = readOpenAiText(payload);
    if (!text) return { ok: false, error: "The model service returned an empty answer." };
    return { ok: true, text: text.slice(0, MAX_RESPONSE_CHARS) };
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    return {
      ok: false,
      retryable: !aborted,
      error: aborted
        ? "The model service did not answer in time."
        : "The model service could not be reached.",
    };
  } finally {
    clearTimeout(timer);
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Calls the configured provider. Never throws: every failure is returned as a
 * stated reason so the caller can fall back to the curated library answer.
 * One retry is attempted for rate limits, transient server errors and network
 * failures; a timeout or rejected credential is not retried.
 */
export async function callChatModel(
  messages: ChatMessage[],
  config: AiProviderConfig,
): Promise<{ ok: boolean; text?: string; error?: string; attempts?: number }> {
  let last: { ok: boolean; text?: string; error?: string; retryable?: boolean } = {
    ok: false,
    error: "The model service could not be reached.",
  };
  let attempts = 0;
  for (let attempt = 1; attempt <= 2; attempt++) {
    attempts = attempt;
    last = await requestOnce(messages, config);
    if (last.ok) return { ...last, attempts };
    if (!last.retryable || attempt === 2) break;
    await wait(RETRY_DELAY_MS);
  }
  return { ok: false, text: last.text, error: last.error, attempts };
}

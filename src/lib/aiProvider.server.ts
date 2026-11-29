/**
 * Server-only model provider for the learning assistant.
 *
 * This is deliberately opt-in at three levels:
 *  1. `LIFELINE_AI_ENABLED=1` — an explicit owner decision, not inferred from a
 *     key being present.
 *  2. a complete endpoint + key + model configuration;
 *  3. separate flags for personal context and images, both off by default.
 *
 * The key is read only here, on the server, and is never logged or returned.
 * Without a complete configuration `aiProviderConfig()` returns null and the
 * assistant answers from the curated library with a stated limitation.
 *
 * Safety boundaries enforced by the caller (`knowledge.ts`, `assistant.functions.ts`):
 * no diagnosis, no prescribing, no doses, emergency escalation first, and a
 * fallback to the reviewed library answer when the model output fails the
 * filter or the provider fails.
 */
export interface AiProviderConfig {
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

function env(name: string): string {
  const value = process.env[name];
  return typeof value === "string" ? value.trim() : "";
}

function flag(name: string): boolean {
  return env(name) === "1";
}

/**
 * A base URL (`https://host/v1`) or a full chat-completions URL. Plain HTTP is
 * accepted only for a local development server, so a key is never sent in clear
 * text to a remote host.
 */
function normaliseEndpoint(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  const local =
    url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "[::1]";
  if (url.protocol !== "https:" && !(url.protocol === "http:" && local)) return null;
  url.hash = "";
  url.search = "";
  const path = url.pathname.replace(/\/+$/, "");
  url.pathname = /\/chat\/completions$/.test(path) ? path : `${path}/chat/completions`;
  return url.toString();
}

export function aiProviderConfig(): AiProviderConfig | null {
  if (!flag("LIFELINE_AI_ENABLED")) return null;
  const endpoint = normaliseEndpoint(env("LIFELINE_AI_API_URL"));
  const apiKey = env("LIFELINE_AI_API_KEY");
  const model = env("LIFELINE_AI_MODEL");
  if (!endpoint || !apiKey || !model) return null;
  return {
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
function readText(payload: CompletionResponse): string | null {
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

/**
 * Calls the configured provider. Never throws: every failure is returned as a
 * stated reason so the caller can fall back to the curated library answer.
 */
export async function callChatModel(
  messages: ChatMessage[],
  config: AiProviderConfig,
): Promise<{ ok: boolean; text?: string; error?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(config.endpoint, {
      method: "POST",
      headers: {
        authorization: `Bearer ${config.apiKey}`,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        temperature: 0.2,
        max_tokens: 700,
        stream: false,
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      const status = response.status;
      const reason =
        status === 401 || status === 403
          ? "The model service rejected its configured credentials."
          : status === 429
            ? "The model service is rate-limiting requests. Try again shortly."
            : `The model service returned an error (${status}).`;
      return { ok: false, error: reason };
    }
    const payload = (await response.json()) as CompletionResponse;
    const text = readText(payload);
    if (!text) return { ok: false, error: "The model service returned an empty answer." };
    return { ok: true, text: text.slice(0, MAX_RESPONSE_CHARS) };
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    return {
      ok: false,
      error: aborted
        ? "The model service did not answer in time."
        : "The model service could not be reached.",
    };
  } finally {
    clearTimeout(timer);
  }
}

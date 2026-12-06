/**
 * Server-side speech-to-text for browsers without the Web Speech API.
 *
 * Two transports behind one call:
 *  - Google Gemini audio input (preferred when the assistant already uses it)
 *  - any OpenAI-compatible `/audio/transcriptions` endpoint (Whisper style)
 *
 * Opt-in: `LIFELINE_STT_ENABLED=1` plus STT credentials. Without a complete
 * configuration `sttConfig()` returns null and the browser says transcription
 * is not configured instead of pretending it worked.
 *
 * Audio is sent only to the configured provider, is never written to disk or
 * logged, and is capped in size and duration. The key stays on the server.
 */
type SttConfig = {
  provider: "gemini" | "openai-compatible";
  url: string;
  apiKey: string;
  model: string;
  name: string;
};

const MAX_BYTES = 8 * 1024 * 1024;
const TIMEOUT_MS = 30_000;
const AUDIO_DATA_URL = /^data:audio\/(webm|ogg|mp4|m4a|x-m4a|wav|mpeg|mp3);base64,([A-Za-z0-9+/=]+)$/;

function https(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function env(name: string) {
  const value = process.env[name]?.trim();
  return value ? value : "";
}

export function sttConfig(): SttConfig | null {
  if (env("LIFELINE_STT_ENABLED") !== "1") return null;

  const ownUrl = env("LIFELINE_STT_API_URL");
  const ownKey = env("LIFELINE_STT_API_KEY");
  if (ownUrl && ownKey && https(ownUrl)) {
    return {
      provider: "openai-compatible",
      url: ownUrl.replace(/\/+$/, ""),
      apiKey: ownKey,
      model: env("LIFELINE_STT_MODEL") || "whisper-1",
      name: env("LIFELINE_STT_PROVIDER_NAME") || "Speech-to-text service",
    };
  }

  const geminiKey = env("LIFELINE_AI_API_KEY");
  if (geminiKey && (env("LIFELINE_AI_PROVIDER") || "gemini") === "gemini") {
    const base = (env("LIFELINE_AI_API_URL") || "https://generativelanguage.googleapis.com/v1beta")
      .replace(/\/+$/, "");
    return {
      provider: "gemini",
      url: base,
      apiKey: geminiKey,
      model: env("LIFELINE_STT_MODEL") || "gemini-2.5-flash",
      name: "Google Gemini speech-to-text",
    };
  }
  return null;
}

export function sttConfigured() {
  return sttConfig() !== null;
}

export function parseAudioDataUrl(value: string): { mime: string; base64: string } | null {
  const match = AUDIO_DATA_URL.exec(value);
  if (!match) return null;
  const base64 = match[2];
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  const bytes = Math.floor((base64.length * 3) / 4) - padding;
  if (bytes <= 512 || bytes > MAX_BYTES) return null;
  return { mime: `audio/${match[1]}`, base64 };
}

function cleanTranscript(value: string) {
  return value
    .replace(/^```[a-z]*\s*/i, "")
    .replace(/```$/i, "")
    .replace(/^(transcript|transcription)\s*:\s*/i, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 4_000);
}

async function callGemini(
  config: SttConfig,
  audio: { mime: string; base64: string },
  language: string,
): Promise<{ ok: true; text: string } | { ok: false; error: string }> {
  const url = `${config.url}/models/${encodeURIComponent(config.model)}:generateContent?key=${encodeURIComponent(config.apiKey)}`;
  const prompt = [
    "Transcribe the speech in this audio exactly as spoken.",
    "The speaker may use English, Hindi (Devanagari) or Hinglish (Hindi and English mixed).",
    "Write Hindi speech in Devanagari and Hinglish in Latin script as it sounds.",
    "Return only the transcript. Do not answer the question, translate, add a diagnosis, or comment.",
    language ? `Expected language tag: ${language}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }, { inline_data: { mime_type: audio.mime, data: audio.base64 } }],
        },
      ],
      generationConfig: { temperature: 0, maxOutputTokens: 1_200 },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      return { ok: false, error: "The speech service rejected its credentials." };
    }
    if (response.status === 429) {
      return { ok: false, error: "The speech service is busy. Wait a moment and try again." };
    }
    return { ok: false, error: `The speech service returned ${response.status}.` };
  }
  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
    promptFeedback?: { blockReason?: string };
  };
  const text = (data.candidates?.[0]?.content?.parts ?? [])
    .map((part) => part.text ?? "")
    .join(" ")
    .trim();
  if (!text) {
    return {
      ok: false,
      error: data.promptFeedback?.blockReason
        ? "The speech service blocked this audio."
        : "No speech was recognised in the recording.",
    };
  }
  return { ok: true, text: cleanTranscript(text) };
}

async function callOpenAiCompatible(
  config: SttConfig,
  audio: { mime: string; base64: string },
  language: string,
): Promise<{ ok: true; text: string } | { ok: false; error: string }> {
  const endpoint = /\/audio\/transcriptions$/.test(config.url)
    ? config.url
    : `${config.url}/audio/transcriptions`;
  const form = new FormData();
  const bytes = Buffer.from(audio.base64, "base64");
  form.append("file", new Blob([bytes], { type: audio.mime }), "speech.webm");
  form.append("model", config.model);
  form.append("response_format", "json");
  // A Hindi hint helps Devanagari output. Hinglish is code-switched, so let the
  // provider auto-detect for anything else rather than forcing one language.
  if (language.startsWith("hi")) form.append("language", "hi");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { authorization: `Bearer ${config.apiKey}` },
    body: form,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      return { ok: false, error: "The speech service rejected its credentials." };
    }
    if (response.status === 429) {
      return { ok: false, error: "The speech service is busy. Wait a moment and try again." };
    }
    return { ok: false, error: `The speech service returned ${response.status}.` };
  }
  const data = (await response.json()) as { text?: string };
  const text = cleanTranscript(data.text ?? "");
  if (!text) return { ok: false, error: "No speech was recognised in the recording." };
  return { ok: true, text };
}

export async function transcribeAudio(input: {
  audioDataUrl: string;
  language?: string;
}): Promise<{ ok: true; text: string } | { ok: false; error: string }> {
  const config = sttConfig();
  if (!config) {
    return {
      ok: false,
      error:
        "Server speech-to-text is not configured on this deployment. Type the question or use a browser with speech recognition.",
    };
  }
  const audio = parseAudioDataUrl(input.audioDataUrl);
  if (!audio) {
    return { ok: false, error: "The recording was empty, too short or too large to transcribe." };
  }
  const language = (input.language ?? "").slice(0, 20);
  try {
    return config.provider === "gemini"
      ? await callGemini(config, audio, language)
      : await callOpenAiCompatible(config, audio, language);
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      return { ok: false, error: "The speech service did not answer in time. Try again." };
    }
    return { ok: false, error: "The recording could not be sent to the speech service." };
  }
}

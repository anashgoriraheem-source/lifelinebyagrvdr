import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseAudioDataUrl, sttConfig } from "./transcribe.server";

const KEYS = [
  "LIFELINE_STT_ENABLED",
  "LIFELINE_STT_API_URL",
  "LIFELINE_STT_API_KEY",
  "LIFELINE_STT_MODEL",
  "LIFELINE_STT_PROVIDER_NAME",
  "LIFELINE_AI_API_KEY",
  "LIFELINE_AI_API_URL",
  "LIFELINE_AI_PROVIDER",
];

beforeEach(() => {
  for (const key of KEYS) vi.stubEnv(key, "");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("server speech-to-text configuration", () => {
  it("stays off unless explicitly enabled", () => {
    vi.stubEnv("LIFELINE_AI_API_KEY", "test-key");
    expect(sttConfig()).toBeNull();
  });

  it("uses Gemini when the assistant provider is Gemini", () => {
    vi.stubEnv("LIFELINE_STT_ENABLED", "1");
    vi.stubEnv("LIFELINE_AI_API_KEY", "test-key");
    vi.stubEnv("LIFELINE_AI_PROVIDER", "gemini");
    vi.stubEnv("LIFELINE_AI_API_URL", "https://generativelanguage.googleapis.com/v1beta");
    const config = sttConfig();
    expect(config?.provider).toBe("gemini");
    expect(config?.model).toBe("gemini-2.5-flash");
    expect(config?.apiKey).toBe("test-key");
  });

  it("prefers an explicit OpenAI-compatible transcription endpoint", () => {
    vi.stubEnv("LIFELINE_STT_ENABLED", "1");
    vi.stubEnv("LIFELINE_STT_API_URL", "https://speech.example.com/v1");
    vi.stubEnv("LIFELINE_STT_API_KEY", "speech-key");
    vi.stubEnv("LIFELINE_AI_API_KEY", "assistant-key");
    vi.stubEnv("LIFELINE_AI_PROVIDER", "gemini");
    const config = sttConfig();
    expect(config?.provider).toBe("openai-compatible");
    expect(config?.model).toBe("whisper-1");
  });

  it("refuses a non-HTTPS transcription endpoint", () => {
    vi.stubEnv("LIFELINE_STT_ENABLED", "1");
    vi.stubEnv("LIFELINE_STT_API_URL", "http://speech.example.com/v1");
    vi.stubEnv("LIFELINE_STT_API_KEY", "speech-key");
    expect(sttConfig()).toBeNull();
  });
});

describe("audio data URL validation", () => {
  it("accepts a webm data URL and reports its mime type", () => {
    const bytes = Buffer.alloc(700);
    const url = `data:audio/webm;base64,${bytes.toString("base64")}`;
    expect(parseAudioDataUrl(url)).toEqual({
      mime: "audio/webm",
      base64: bytes.toString("base64"),
    });
  });

  it("rejects empty, tiny, huge, non-audio and malformed payloads", () => {
    expect(parseAudioDataUrl("")).toBeNull();
    expect(parseAudioDataUrl("data:audio/webm;base64,AAAA")).toBeNull();
    expect(parseAudioDataUrl("data:image/png;base64,AAAAAAAA")).toBeNull();
    expect(parseAudioDataUrl("not a data url")).toBeNull();
    const huge = `data:audio/webm;base64,${"A".repeat(12_000_000)}`;
    expect(parseAudioDataUrl(huge)).toBeNull();
  });
});

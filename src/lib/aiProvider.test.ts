import { afterEach, describe, expect, it, vi } from "vitest";
import { aiProviderConfig, callChatModel } from "./aiProvider.server";

const ENV_KEYS = [
  "LIFELINE_AI_ENABLED",
  "LIFELINE_AI_API_URL",
  "LIFELINE_AI_API_KEY",
  "LIFELINE_AI_MODEL",
  "LIFELINE_AI_PROVIDER",
  "LIFELINE_AI_PROVIDER_NAME",
  "LIFELINE_AI_ALLOW_PERSONAL_CONTEXT",
  "LIFELINE_AI_ALLOW_IMAGES",
];

function configure(overrides: Record<string, string> = {}) {
  vi.stubEnv("LIFELINE_AI_ENABLED", "1");
  vi.stubEnv("LIFELINE_AI_API_URL", "https://models.example.test/v1");
  vi.stubEnv("LIFELINE_AI_API_KEY", "test-key-not-real");
  vi.stubEnv("LIFELINE_AI_MODEL", "test-model");
  for (const [key, value] of Object.entries(overrides)) vi.stubEnv(key, value);
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("aiProviderConfig", () => {
  it("is off unless the owner explicitly enables it", () => {
    expect(aiProviderConfig()).toBeNull();
    // A complete configuration alone must not switch it on.
    vi.stubEnv("LIFELINE_AI_API_URL", "https://models.example.test/v1");
    vi.stubEnv("LIFELINE_AI_API_KEY", "test-key-not-real");
    vi.stubEnv("LIFELINE_AI_MODEL", "test-model");
    expect(aiProviderConfig()).toBeNull();
  });

  it("requires an endpoint, key and model", () => {
    configure({ LIFELINE_AI_API_KEY: "" });
    expect(aiProviderConfig()).toBeNull();
    vi.unstubAllEnvs();
    configure({ LIFELINE_AI_MODEL: "" });
    expect(aiProviderConfig()).toBeNull();
  });

  it("normalises a base URL and keeps a full completions URL", () => {
    configure();
    expect(aiProviderConfig()?.endpoint).toBe("https://models.example.test/v1/chat/completions");
    vi.unstubAllEnvs();
    configure({ LIFELINE_AI_API_URL: "https://models.example.test/v1/chat/completions/" });
    expect(aiProviderConfig()?.endpoint).toBe("https://models.example.test/v1/chat/completions");
  });

  it("refuses clear-text remote endpoints but allows a local server", () => {
    configure({ LIFELINE_AI_API_URL: "http://models.example.test/v1" });
    expect(aiProviderConfig()).toBeNull();
    vi.unstubAllEnvs();
    configure({ LIFELINE_AI_API_URL: "http://localhost:11434/v1" });
    expect(aiProviderConfig()?.endpoint).toBe("http://localhost:11434/v1/chat/completions");
  });

  it("keeps personal context and images off by default", () => {
    configure();
    const config = aiProviderConfig();
    expect(config?.kind).toBe("openai-compatible");
    expect(config?.allowPersonalContext).toBe(false);
    expect(config?.allowImages).toBe(false);
    expect(config?.apiKey).toBe("test-key-not-real");
    expect(config?.name).toBe("OpenAI-compatible provider");
  });

  it("builds a Gemini generateContent endpoint from the provider name", () => {
    configure({
      LIFELINE_AI_PROVIDER: "gemini",
      LIFELINE_AI_API_URL: "https://generativelanguage.googleapis.com/v1beta",
      LIFELINE_AI_MODEL: "gemini-2.5-flash",
    });
    const config = aiProviderConfig();
    expect(config?.kind).toBe("gemini");
    expect(config?.name).toBe("Google Gemini");
    expect(config?.endpoint).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    );
  });

  it("accepts a full Gemini model URL without duplicating the model", () => {
    configure({
      LIFELINE_AI_PROVIDER: "gemini",
      LIFELINE_AI_API_URL: "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro",
      LIFELINE_AI_MODEL: "gemini-2.5-pro",
    });
    expect(aiProviderConfig()?.endpoint).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent",
    );
  });
});

describe("callChatModel", () => {
  it("sends the bearer key and returns the model text", async () => {
    configure();
    const fetchMock = vi.fn(async () =>
      Response.json({ choices: [{ message: { content: "  Keep the person still.  " } }] }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const config = aiProviderConfig()!;
    const result = await callChatModel([{ role: "user", content: "help" }], config);
    expect(result).toMatchObject({ ok: true, text: "Keep the person still.", attempts: 1 });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://models.example.test/v1/chat/completions");
    expect((init.headers as Record<string, string>).authorization).toBe("Bearer test-key-not-real");
    expect(JSON.parse(String(init.body))).toMatchObject({ model: "test-model", stream: false });
  });

  it("sends Gemini its key header and system instruction, then reads candidates", async () => {
    configure({
      LIFELINE_AI_PROVIDER: "gemini",
      LIFELINE_AI_API_URL: "https://generativelanguage.googleapis.com/v1beta",
      LIFELINE_AI_MODEL: "gemini-2.5-flash",
    });
    const fetchMock = vi.fn(async () =>
      Response.json({
        candidates: [{ content: { parts: [{ text: "Call emergency services first." }] } }],
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const config = aiProviderConfig()!;
    const result = await callChatModel(
      [
        { role: "system", content: "system rules" },
        { role: "user", content: "chest pain" },
      ],
      config,
    );
    expect(result).toMatchObject({ ok: true, text: "Call emergency services first." });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain("models/gemini-2.5-flash:generateContent");
    expect((init.headers as Record<string, string>)["x-goog-api-key"]).toBe("test-key-not-real");
    const body = JSON.parse(String(init.body));
    expect(body.systemInstruction.parts[0].text).toContain("system rules");
    expect(body.contents[0]).toMatchObject({ role: "user" });
  });

  it("maps provider failures to a stated reason without leaking the key", async () => {
    configure();
    const config = aiProviderConfig()!;
    for (const [status, expected] of [
      [401, /rejected its configured credentials/],
      [429, /rate-limiting/],
      [500, /returned an error \(500\)/],
    ] as const) {
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => new Response("nope", { status })),
      );
      const result = await callChatModel([], config);
      expect(result.ok).toBe(false);
      expect(result.error).toMatch(expected);
      expect(JSON.stringify(result)).not.toContain("test-key-not-real");
    }
  });

  it("rejects an empty answer", async () => {
    configure();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ choices: [{ message: {} }] })),
    );
    const result = await callChatModel([], aiProviderConfig()!);
    expect(result).toMatchObject({
      ok: false,
      error: "The model service returned an empty answer.",
      attempts: 1,
    });
  });

  it("treats a blocked Gemini answer as a safety refusal, not a retry", async () => {
    configure({
      LIFELINE_AI_PROVIDER: "gemini",
      LIFELINE_AI_MODEL: "gemini-2.5-flash",
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ promptFeedback: { blockReason: "SAFETY" } })),
    );
    const result = await callChatModel([], aiProviderConfig()!);
    expect(result).toMatchObject({
      ok: false,
      error: "The model service blocked this answer for safety reasons.",
      attempts: 1,
    });
  });

  it("reports a timeout and a network failure distinctly", async () => {
    configure();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        const error = new Error("aborted");
        error.name = "AbortError";
        throw error;
      }),
    );
    expect(await callChatModel([], aiProviderConfig()!)).toMatchObject({
      ok: false,
      error: "The model service did not answer in time.",
      attempts: 1,
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("fetch failed");
      }),
    );
    expect(await callChatModel([], aiProviderConfig()!)).toMatchObject({
      ok: false,
      error: "The model service could not be reached.",
      attempts: 2,
    });
  });

  it("caps the returned text", async () => {
    configure();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ choices: [{ message: { content: "x".repeat(20_000) } }] })),
    );
    const result = await callChatModel([], aiProviderConfig()!);
    expect(result.ok).toBe(true);
    expect(result.text?.length).toBe(8000);
  });
});

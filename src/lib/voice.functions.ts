import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";

const voiceInput = z.object({
  /** `data:audio/...;base64,...` from MediaRecorder. Capped before decoding. */
  audioDataUrl: z.string().min(600).max(12_000_000),
  language: z.string().max(20).optional(),
  durationMs: z.number().int().min(0).max(120_000).optional(),
});

export const voiceCapabilities = createServerFn({ method: "GET" }).handler(async () => {
  const { sttConfigured } = await import("./transcribe.server");
  return { serverTranscription: sttConfigured() };
});

/**
 * Browser microphone recordings reach the configured provider only through this
 * server function. It enforces a rate limit, rejects empty/too-short audio and
 * returns a typed failure. It never claims a transcript when none was produced.
 */
export const transcribeVoice = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => voiceInput.parse(data))
  .handler(async ({ data }): Promise<{ ok: true; text: string } | { ok: false; error: string }> => {
    const { checkRateLimit, rateKey } = await import("./rateLimit.server");
    const request = getRequest();
    const ip = request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
    const { optionalSupabaseUser } = await import("./serverAuth.server");
    const session = await optionalSupabaseUser();

    if (!checkRateLimit(rateKey("voice", session?.userId ?? null, ip), 6, 60_000)) {
      return {
        ok: false,
        error:
          "Too many recordings in a short time. Wait a minute, then try again or type the question.",
      };
    }
    if (data.durationMs !== undefined && data.durationMs > 0 && data.durationMs < 450) {
      return { ok: false, error: "The recording was too short. Speak again and stop the recording." };
    }

    const { transcribeAudio } = await import("./transcribe.server");
    return transcribeAudio({ audioDataUrl: data.audioDataUrl, language: data.language });
  });

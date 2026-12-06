import { describe, expect, it } from "vitest";
import { answerExcerpt, voiceErrorKey, voiceErrorKind } from "./assistantVoiceCopy";

describe("voice screen copy", () => {
  it("maps every microphone failure to a visible message and a typed state", () => {
    expect(voiceErrorKey("denied")).toBe("chat.voiceDenied");
    expect(voiceErrorKind("denied")).toBe("microphone-denied");
    expect(voiceErrorKey("no-microphone")).toBe("chat.voiceNoMic");
    expect(voiceErrorKind("no-microphone")).toBe("microphone-missing");
    expect(voiceErrorKey("unconfigured")).toBe("chat.voiceNotConfigured");
    expect(voiceErrorKind("unconfigured")).toBe("transcription-unconfigured");
    expect(voiceErrorKey("insecure")).toBe("chat.voiceInsecure");
    expect(voiceErrorKind("insecure")).toBe("speech-unsupported");
    expect(voiceErrorKey("transcribe-failed")).toBe("chat.voiceTranscribeFailed");
    expect(voiceErrorKind("transcribe-failed")).toBe("transcription-failed");
    expect(voiceErrorKey(null)).toBeNull();
    expect(voiceErrorKind(null)).toBeNull();
  });

  it("never invents an excerpt from empty text", () => {
    expect(answerExcerpt("   ")).toBe("");
  });

  it("keeps a short answer intact but strips markdown noise", () => {
    expect(answerExcerpt("**Call 112** now. Stay with the person.")).toBe(
      "Call 112 now. Stay with the person.",
    );
  });

  it("cuts a long answer at a sentence boundary inside the budget", () => {
    const first = "Call 112 or ask someone to call while you help. ";
    const second = "Check whether the person responds and is breathing normally. ";
    const excerpt = answerExcerpt(first + second + "x".repeat(400), 120);
    expect(excerpt.endsWith("normally.")).toBe(true);
    expect(excerpt.length).toBeLessThanOrEqual(120);
  });

  it("trims at a word boundary with an ellipsis when no sentence ends in time", () => {
    const excerpt = answerExcerpt("a ".repeat(300), 60);
    expect(excerpt.endsWith("…")).toBe(true);
    expect(excerpt).not.toContain("  ");
    expect(excerpt.length).toBeLessThanOrEqual(61);
  });
});

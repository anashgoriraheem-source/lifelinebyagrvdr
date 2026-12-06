import type { VoiceError } from "@/hooks/useSpeech";
import type { VoiceErrorKind } from "@/lib/assistantUiState";
import type { MessageKey } from "@/i18n/messages/en";

/**
 * Pure copy helpers for the voice screen.
 *
 * The screen shows a short line under the orb instead of chat bubbles, so the
 * answer text needs a safe excerpt that never cuts a word in half. The error
 * mapping is a single table so the same microphone failure cannot read
 * differently on two surfaces.
 */

const ERROR_KINDS: Record<VoiceError, VoiceErrorKind> = {
  denied: "microphone-denied",
  "no-microphone": "microphone-missing",
  "no-speech": "no-speech",
  "too-short": "too-short",
  unsupported: "speech-unsupported",
  insecure: "speech-unsupported",
  network: "network",
  unconfigured: "transcription-unconfigured",
  "transcribe-failed": "transcription-failed",
  failed: "unknown",
};

const ERROR_KEYS: Record<VoiceError, MessageKey> = {
  denied: "chat.voiceDenied",
  "no-microphone": "chat.voiceNoMic",
  "no-speech": "chat.voiceNoSpeech",
  "too-short": "chat.voiceTooShort",
  unsupported: "chat.voiceUnsupportedInput",
  insecure: "chat.voiceInsecure",
  network: "chat.voiceNetwork",
  unconfigured: "chat.voiceNotConfigured",
  "transcribe-failed": "chat.voiceTranscribeFailed",
  failed: "chat.voiceFailed",
};

export function voiceErrorKind(error: VoiceError | null): VoiceErrorKind | null {
  return error ? ERROR_KINDS[error] : null;
}

export function voiceErrorKey(error: VoiceError | null): MessageKey | null {
  return error ? ERROR_KEYS[error] : null;
}

/**
 * A readable excerpt of an answer for the line under the orb.
 *
 * Markdown emphasis is removed, whitespace collapsed, and the cut lands on the
 * last sentence boundary that fits. A single sentence longer than the budget is
 * trimmed at a word boundary and marked with an ellipsis; the full answer stays
 * one tap away in the conversation panel.
 */
export function answerExcerpt(text: string, max = 240): string {
  const clean = text
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*_#>`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= max) return clean;
  const budget = clean.slice(0, max);
  const sentenceEnd = Math.max(
    budget.lastIndexOf(". "),
    budget.lastIndexOf("? "),
    budget.lastIndexOf("! "),
  );
  if (sentenceEnd > max * 0.45) return budget.slice(0, sentenceEnd + 1).trim();
  const wordEnd = budget.lastIndexOf(" ");
  return `${budget.slice(0, wordEnd > 0 ? wordEnd : max).trim()}…`;
}

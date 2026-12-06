/**
 * The voice screen's UI state machine.
 *
 * The orb must never show a state that the app is not actually in. Every phase
 * here is driven by a real event: the recognition hook starting, an assistant
 * request being in flight, speech synthesis starting/ending, or a typed failure.
 *
 * A request carries a monotonic id. A late answer or failure from an older
 * request is ignored, so out-of-order async work cannot overwrite a newer turn.
 * A potential emergency is sticky: only an explicit "I'm safe" (or a reset)
 * clears it, and no lower triage level can lower it.
 */
export type VoicePhase = "idle" | "listening" | "processing" | "speaking" | "emergency" | "error";

export type VoiceErrorKind =
  | "microphone-denied"
  | "microphone-missing"
  | "speech-unsupported"
  | "no-speech"
  | "too-short"
  | "transcription-unconfigured"
  | "transcription-failed"
  | "network"
  | "provider"
  | "speech-output"
  | "unknown";

export interface VoiceUiState {
  phase: VoicePhase;
  emergency: boolean;
  error: VoiceErrorKind | null;
  /** In-flight request id; 0 when nothing is in flight. */
  requestId: number;
  /** Last request id that produced a state change. */
  answeredRequestId: number;
}

export const INITIAL_VOICE_UI: VoiceUiState = {
  phase: "idle",
  emergency: false,
  error: null,
  requestId: 0,
  answeredRequestId: 0,
};

export type VoiceUiEvent =
  | { type: "listen-start" }
  | { type: "listen-stop" }
  | { type: "request"; requestId: number }
  | { type: "answer"; requestId: number; level: number }
  | { type: "speak-start" }
  | { type: "speak-end" }
  | { type: "fail"; error: VoiceErrorKind; requestId?: number }
  | { type: "dismiss-error" }
  | { type: "safe" }
  | { type: "reset" };

export function applyVoiceUiEvent(state: VoiceUiState, event: VoiceUiEvent): VoiceUiState {
  switch (event.type) {
    case "reset":
      return INITIAL_VOICE_UI;

    case "listen-start":
      // A request that is already running owns the screen; starting capture
      // during it would show "Listening" while an answer is on its way.
      if (state.phase === "processing") return state;
      return { ...state, phase: "listening", error: null };

    case "listen-stop":
      if (state.phase !== "listening") return state;
      return { ...state, phase: state.emergency ? "emergency" : "idle" };

    case "request":
      return {
        ...state,
        phase: state.emergency ? "emergency" : "processing",
        requestId: event.requestId,
        error: null,
      };

    case "answer":
      if (event.requestId !== state.requestId) return state;
      return {
        ...state,
        phase: state.emergency ? "emergency" : "idle",
        emergency: state.emergency || event.level >= 2,
        error: null,
        answeredRequestId: event.requestId,
        requestId: 0,
      };

    case "speak-start":
      // Speech can only be heard after an answer exists. If the answer was an
      // emergency, the emergency presentation stays on screen while it plays.
      if (state.phase === "processing") return state;
      return { ...state, phase: state.emergency ? "emergency" : "speaking", error: null };

    case "speak-end":
      if (state.phase !== "speaking" && state.phase !== "emergency") return state;
      return { ...state, phase: state.emergency ? "emergency" : "idle" };

    case "fail": {
      if (event.requestId !== undefined && event.requestId !== state.requestId) return state;
      return {
        ...state,
        phase: state.emergency ? "emergency" : "error",
        error: event.error,
        requestId: 0,
      };
    }

    case "dismiss-error":
      if (!state.error) return state;
      return { ...state, phase: state.emergency ? "emergency" : "idle", error: null };

    case "safe":
      return { ...state, emergency: false, error: null, phase: "idle" };

    default:
      return state;
  }
}

/** The visual state the orb should render. */
export function orbPhase(state: VoiceUiState): VoicePhase {
  if (state.emergency) return "emergency";
  return state.phase;
}

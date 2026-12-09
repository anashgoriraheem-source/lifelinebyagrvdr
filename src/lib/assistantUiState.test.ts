import { describe, expect, it } from "vitest";
import {
  INITIAL_VOICE_UI,
  applyVoiceUiEvent,
  orbPhase,
  type VoiceUiEvent,
  type VoiceUiState,
} from "./assistantUiState";

function run(events: VoiceUiEvent[], from: VoiceUiState = INITIAL_VOICE_UI): VoiceUiState {
  return events.reduce(applyVoiceUiEvent, from);
}

describe("voice assistant UI state", () => {
  it("starts idle with no emergency or error", () => {
    expect(INITIAL_VOICE_UI).toMatchObject({ phase: "idle", emergency: false, error: null });
    expect(orbPhase(INITIAL_VOICE_UI)).toBe("idle");
  });

  it("only shows listening when capture actually starts, and returns to idle on stop", () => {
    const listening = run([{ type: "listen-start" }]);
    expect(listening.phase).toBe("listening");
    expect(run([{ type: "listen-stop" }], listening).phase).toBe("idle");
  });

  it("ignores a listen start while a request is in flight", () => {
    const processing = run([{ type: "request", requestId: 1 }]);
    expect(processing.phase).toBe("processing");
    expect(run([{ type: "listen-start" }], processing).phase).toBe("processing");
  });

  it("ignores an answer from a stale request", () => {
    let state = run([
      { type: "request", requestId: 1 },
      { type: "request", requestId: 2 },
    ]);
    state = run([{ type: "answer", requestId: 1, level: 3 }], state);
    expect(state.phase).toBe("processing");
    expect(state.emergency).toBe(false);
    state = run([{ type: "answer", requestId: 2, level: 0 }], state);
    expect(state.phase).toBe("idle");
    expect(state.answeredRequestId).toBe(2);
  });

  it("raises a sticky emergency and never lets a later lower level clear it", () => {
    let state = run([
      { type: "request", requestId: 1 },
      { type: "answer", requestId: 1, level: 3 },
    ]);
    expect(state.emergency).toBe(true);
    expect(orbPhase(state)).toBe("emergency");

    state = run(
      [
        { type: "request", requestId: 2 },
        { type: "answer", requestId: 2, level: 1 },
      ],
      state,
    );
    expect(state.emergency).toBe(true);
    expect(orbPhase(state)).toBe("emergency");
  });

  it("keeps the emergency presentation while speech plays", () => {
    let state = run([
      { type: "request", requestId: 1 },
      { type: "answer", requestId: 1, level: 3 },
      { type: "speak-start" },
    ]);
    expect(orbPhase(state)).toBe("emergency");
    state = run([{ type: "speak-end" }], state);
    expect(orbPhase(state)).toBe("emergency");
  });

  it("clears the emergency only on an explicit safe acknowledgement", () => {
    const emergency = run([
      { type: "request", requestId: 1 },
      { type: "answer", requestId: 1, level: 2 },
    ]);
    expect(run([{ type: "safe" }], emergency).emergency).toBe(false);
    expect(run([{ type: "reset" }], emergency).emergency).toBe(false);
  });

  it("shows speaking only after a real speech start and clears it on end", () => {
    const speaking = run([{ type: "speak-start" }]);
    expect(speaking.phase).toBe("speaking");
    expect(run([{ type: "speak-end" }], speaking).phase).toBe("idle");
  });

  it("does not show speaking while a request is still processing", () => {
    const state = run([{ type: "request", requestId: 7 }, { type: "speak-start" }]);
    expect(state.phase).toBe("processing");
  });

  it("shows an error with a retry path and keeps an active emergency visible", () => {
    const error = run([{ type: "fail", error: "microphone-denied" }]);
    expect(error.phase).toBe("error");
    expect(error.error).toBe("microphone-denied");
    expect(run([{ type: "dismiss-error" }], error).phase).toBe("idle");

    const emergency = run([
      { type: "request", requestId: 1 },
      { type: "answer", requestId: 1, level: 3 },
      { type: "fail", error: "network" },
    ]);
    expect(orbPhase(emergency)).toBe("emergency");
    expect(emergency.error).toBe("network");
    expect(run([{ type: "safe" }], emergency).error).toBeNull();
  });

  it("ignores a failure from a stale request", () => {
    const state = run([
      { type: "request", requestId: 2 },
      { type: "fail", error: "provider", requestId: 1 },
    ]);
    expect(state.phase).toBe("processing");
    expect(state.error).toBeNull();
  });

  it("resets to the initial state", () => {
    const state = run([
      { type: "request", requestId: 1 },
      { type: "answer", requestId: 1, level: 3 },
      { type: "reset" },
    ]);
    expect(state).toEqual(INITIAL_VOICE_UI);
  });
});

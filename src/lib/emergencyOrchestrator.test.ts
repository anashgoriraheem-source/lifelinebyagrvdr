import { beforeEach, describe, expect, it } from "vitest";
import {
  INITIAL_EMERGENCY_SESSION,
  applyEmergencyEvent,
  describeEmergencyState,
  isActiveEmergency,
  loadEmergencySession,
  saveEmergencySession,
  type EmergencySession,
} from "./emergencyOrchestrator";

const at = 1_800_000_000_000;

function apply(
  session: EmergencySession,
  event: Parameters<typeof applyEmergencyEvent>[1],
): EmergencySession {
  return applyEmergencyEvent(session, event);
}

beforeEach(() => {
  sessionStorage.clear();
});

describe("emergency state machine", () => {
  it("starts idle and treats a level 1 message as monitoring, not an incident", () => {
    const next = apply(INITIAL_EMERGENCY_SESSION, { type: "signal", at, level: 1 });
    expect(next.state).toBe("MONITORING");
    expect(next.incidentId).toBeNull();
    expect(isActiveEmergency(next.state)).toBe(false);
  });

  it("opens one incident for a level 2 or 3 description", () => {
    const next = apply(INITIAL_EMERGENCY_SESSION, { type: "signal", at, level: 3 });
    expect(next.state).toBe("POTENTIAL_EMERGENCY");
    expect(next.level).toBe(3);
    expect(next.incidentId).toMatch(/^emg-/);
    expect(isActiveEmergency(next.state)).toBe(true);
  });

  it("does not create a second incident for duplicate signals", () => {
    const first = apply(INITIAL_EMERGENCY_SESSION, { type: "signal", at, level: 2 });
    const second = apply(first, { type: "signal", at: at + 1000, level: 3 });
    const third = apply(second, { type: "signal", at: at + 2000, level: 2 });
    expect(second.incidentId).toBe(first.incidentId);
    expect(third.incidentId).toBe(first.incidentId);
    expect(third.level).toBe(3);
    expect(third.state).toBe("POTENTIAL_EMERGENCY");
  });

  it("only closes on an explicit person action, never on a lower signal", () => {
    const active = apply(INITIAL_EMERGENCY_SESSION, { type: "signal", at, level: 3 });
    const quiet = apply(active, { type: "signal", at: at + 1000, level: 0 });
    expect(quiet.state).toBe("POTENTIAL_EMERGENCY");
    const closed = apply(quiet, { type: "user-dismissed", at: at + 2000 });
    expect(closed.state).toBe("CANCELLED");
    expect(isActiveEmergency(closed.state)).toBe(false);
  });

  it("starts a fresh incident after a previous one was cancelled", () => {
    const first = apply(INITIAL_EMERGENCY_SESSION, { type: "signal", at, level: 3 });
    const cancelled = apply(first, { type: "cancelled", at: at + 1000, reason: "test" });
    const again = apply(cancelled, { type: "signal", at: at + 2000, level: 3 });
    expect(again.state).toBe("POTENTIAL_EMERGENCY");
    expect(again.incidentId).not.toBe(first.incidentId);
  });

  it("walks through SOS, dialling and contact queuing in order", () => {
    let session = apply(INITIAL_EMERGENCY_SESSION, { type: "signal", at, level: 3 });
    session = apply(session, { type: "user-confirmed", at: at + 1 });
    expect(session.state).toBe("EMERGENCY_CONFIRMED_BY_USER");
    session = apply(session, { type: "sos-started", at: at + 2, testMode: false });
    expect(session.state).toBe("SOS_INITIATED");
    session = apply(session, { type: "dial-prompted", at: at + 3 });
    expect(session.state).toBe("CONTACTING_EMERGENCY_SERVICES");
    session = apply(session, { type: "contacts-queued", at: at + 4, count: 2 });
    expect(session.state).toBe("CONTACTS_NOTIFIED");
    expect(session.contactsQueued).toBe(2);
  });

  it("records a contact failure as awaiting response, not as success", () => {
    let session = apply(INITIAL_EMERGENCY_SESSION, { type: "signal", at, level: 2 });
    session = apply(session, { type: "contacts-failed", at: at + 1, reason: "provider down" });
    expect(session.state).toBe("AWAITING_RESPONSE");
    expect(session.lastError).toBe("provider down");
    expect(describeEmergencyState(session)).not.toMatch(/sent|delivered|notified/i);
  });

  it("survives a connection loss without pretending the emergency is over", () => {
    const active = apply(INITIAL_EMERGENCY_SESSION, { type: "signal", at, level: 3 });
    const lost = apply(active, { type: "connection-lost", at: at + 1 });
    expect(lost.state).toBe("CONNECTION_FAILURE");
    expect(describeEmergencyState(lost)).toContain("Offline first-aid guidance");
    const restored = apply(lost, { type: "connection-restored", at: at + 2 });
    expect(restored.state).toBe("AWAITING_RESPONSE");
  });

  it("ignores an out-of-order dial prompt", () => {
    const session = apply(INITIAL_EMERGENCY_SESSION, { type: "dial-prompted", at });
    expect(session).toBe(INITIAL_EMERGENCY_SESSION);
  });

  it("never claims a call or message was delivered", () => {
    for (const state of [
      "POTENTIAL_EMERGENCY",
      "EMERGENCY_CONFIRMED_BY_USER",
      "SOS_INITIATED",
      "CONTACTING_EMERGENCY_SERVICES",
      "CONTACTS_NOTIFIED",
      "AWAITING_RESPONSE",
      "CONNECTION_FAILURE",
    ] as const) {
      const line = describeEmergencyState({ ...INITIAL_EMERGENCY_SESSION, state });
      expect(line).not.toMatch(/has been delivered|call connected|has been notified/i);
    }
  });

  it("persists an active session and restores it, but not a closed one", () => {
    const active = apply(INITIAL_EMERGENCY_SESSION, { type: "signal", at, level: 3 });
    saveEmergencySession(active);
    const restored = loadEmergencySession();
    expect(restored?.state).toBe("POTENTIAL_EMERGENCY");
    expect(restored?.incidentId).toBe(active.incidentId);
    saveEmergencySession({ ...active, state: "CANCELLED" });
    expect(loadEmergencySession()).toBeNull();
  });
});

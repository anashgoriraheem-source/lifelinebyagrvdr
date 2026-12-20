import { describe, expect, it } from "vitest";
import {
  callCandidates,
  callStateUpdate,
  clampCountdown,
  countdownProgress,
  describeSession,
  escalationDue,
  formatCountdown,
  newSosSession,
  nextCallContact,
  remainingSeconds,
  sessionLogLine,
  sosReadiness,
  SOS_DEFAULT_COUNTDOWN,
  SOS_MAX_CALL_CONTACTS,
  type SosCallAttempt,
  type SosSessionState,
} from "./emergencySession";
import type { Contact } from "./types";

const contact = (id: string, phone: string, call = true): Contact => ({
  id,
  name: `Person ${id}`,
  relationship: "Friend",
  phone,
  call,
  sms: true,
});

const attempt = (contactId: string, status: SosCallAttempt["status"] = "dialing"): SosCallAttempt => ({
  id: `a-${contactId}`,
  contactId,
  name: `Person ${contactId}`,
  phone: "+919876543210",
  at: 1_000,
  status,
  detail: "",
  native: true,
});

const session = (patch: Partial<SosSessionState> = {}): SosSessionState => ({
  ...newSosSession({ now: 10_000, countdownSeconds: 15, testMode: false }),
  ...patch,
});

describe("countdown maths", () => {
  it("clamps to the offered range and keeps the 15 s default", () => {
    expect(clampCountdown(0)).toBe(5);
    expect(clampCountdown(999)).toBe(60);
    expect(clampCountdown(Number.NaN)).toBe(SOS_DEFAULT_COUNTDOWN);
    expect(clampCountdown(12.6)).toBe(13);
  });

  it("uses an absolute deadline so a throttled timer cannot extend it", () => {
    const s = newSosSession({ now: 1_000_000, countdownSeconds: 15, testMode: false });
    expect(s.deadline).toBe(1_015_000);
    expect(remainingSeconds(s.deadline, 1_000_000)).toBe(15);
    expect(remainingSeconds(s.deadline, 1_014_100)).toBe(1);
    expect(remainingSeconds(s.deadline, 1_020_000)).toBe(0);
  });

  it("reports progress from 0 to 1 and never beyond", () => {
    expect(countdownProgress(0, 15_000, 0)).toBe(0);
    expect(countdownProgress(0, 15_000, 7_500)).toBeCloseTo(0.5);
    expect(countdownProgress(0, 15_000, 30_000)).toBe(1);
    expect(countdownProgress(5_000, 5_000, 5_000)).toBe(1);
  });

  it("formats whole minutes and seconds", () => {
    expect(formatCountdown(15)).toBe("00:15");
    expect(formatCountdown(60)).toBe("01:00");
    expect(formatCountdown(0)).toBe("00:00");
  });
});

describe("call candidates and escalation", () => {
  const contacts = [
    contact("a", "+919876543210"),
    contact("b", "5551234"),
    contact("c", "not-a-number"),
    contact("d", "+919876543211", false),
    contact("e", "+919876543212"),
  ];

  it("keeps only callable contacts and puts the primary first", () => {
    const result = callCandidates(contacts, "b");
    expect(result.map((c) => c.id)).toEqual(["b", "a", "e"]);
  });

  it("never exceeds the call cap", () => {
    const many = Array.from({ length: 9 }, (_, i) => contact(`c${i}`, `+9198765432${10 + i}`));
    expect(callCandidates(many)).toHaveLength(SOS_MAX_CALL_CONTACTS);
  });

  it("skips contacts already attempted in this session", () => {
    const next = nextCallContact(contacts, "a", [attempt("a"), attempt("b")]);
    expect(next?.id).toBe("e");
    expect(nextCallContact(contacts, "a", [attempt("a"), attempt("b"), attempt("e")])).toBeNull();
  });

  it("escalates only when call state is observable and the last call is over", () => {
    const base = {
      now: 70_000,
      lastAttemptAt: 30_000,
      delaySeconds: 30,
      callStateAvailable: true,
      hasNextContact: true,
    };
    expect(escalationDue({ ...base, lastStatus: "ended" })).toBe(true);
    expect(escalationDue({ ...base, lastStatus: "dialing" })).toBe(false);
    expect(escalationDue({ ...base, lastStatus: "ringing" })).toBe(false);
    expect(escalationDue({ ...base, lastStatus: "connected" })).toBe(false);
    expect(escalationDue({ ...base, callStateAvailable: false, lastStatus: "ended" })).toBe(false);
    expect(escalationDue({ ...base, hasNextContact: false, lastStatus: "ended" })).toBe(false);
    expect(escalationDue({ ...base, now: 40_000, lastStatus: "ended" })).toBe(false);
  });
});

describe("readiness is honest", () => {
  it("blocks when there is nobody callable", () => {
    const readiness = sosReadiness({
      contacts: [contact("a", "+919876543210", false)],
      autoCallConsent: false,
      autoCallEnabled: false,
      nativeDirectCall: false,
      locationGranted: false,
      notificationsGranted: false,
      testMode: false,
    });
    expect(readiness.ready).toBe(false);
    expect(readiness.blockers.join(" ")).toMatch(/trusted contact/i);
  });

  it("blocks automatic calling without consent", () => {
    const readiness = sosReadiness({
      contacts: [contact("a", "+919876543210")],
      autoCallConsent: false,
      autoCallEnabled: true,
      nativeDirectCall: true,
      locationGranted: true,
      notificationsGranted: true,
      testMode: false,
    });
    expect(readiness.ready).toBe(false);
    expect(readiness.blockers.join(" ")).toMatch(/consent/i);
  });

  it("warns instead of claiming a browser can dial by itself", () => {
    const readiness = sosReadiness({
      contacts: [contact("a", "+919876543210")],
      autoCallConsent: true,
      autoCallEnabled: true,
      nativeDirectCall: false,
      locationGranted: false,
      notificationsGranted: false,
      testMode: true,
    });
    expect(readiness.ready).toBe(true);
    const text = readiness.warnings.join(" ");
    expect(text).toMatch(/cannot place a call by itself/i);
    expect(text).toMatch(/not granted/i);
    expect(text).toMatch(/Test mode is on/i);
  });
});

describe("native phone-state callbacks", () => {
  it("never treats offhook or ringing as a confirmed connected call", () => {
    expect(callStateUpdate("offhook")).toMatchObject({ status: "dialing" });
    expect(callStateUpdate("offhook")?.detail).toMatch(/not confirmed/i);
    expect(callStateUpdate("ringing")).toMatchObject({ status: "ringing" });
    expect(callStateUpdate("ringing")?.detail).toMatch(/not confirmed/i);
    expect(callStateUpdate("connected")).toMatchObject({ status: "connected" });
    expect(callStateUpdate("idle")).toMatchObject({ status: "ended" });
    expect(callStateUpdate("something-else")).toBeNull();
  });

  it("describes ringing without claiming the call connected", () => {
    const ringing = describeSession(
      session({ phase: "calling", attempts: [attempt("a", "ringing")] }),
    );
    expect(ringing).toMatch(/ringing/i);
    expect(ringing).not.toMatch(/active call/i);
    expect(ringing).toMatch(/not confirmed/i);
  });
});

describe("session descriptions never overstate", () => {
  it("does not call an accepted request a connected call", () => {
    const dialling = describeSession(
      session({ phase: "calling", attempts: [attempt("a", "dialing")] }),
    );
    expect(dialling).toMatch(/Dialling/i);
    expect(dialling).not.toMatch(/active call/i);
    expect(dialling).toMatch(/not confirmed/i);

    const connected = describeSession(
      session({ phase: "calling", attempts: [attempt("a", "connected")] }),
    );
    expect(connected).toMatch(/reports an active call/i);
  });

  it("shows why no call was placed when there is no callable contact", () => {
    const text = describeSession(
      session({
        phase: "calling",
        error: "No trusted contact with a valid number is saved. Call someone directly.",
      }),
    );
    expect(text).toMatch(/No call was placed/i);
    expect(text).toMatch(/No trusted contact/i);
    expect(text).not.toMatch(/Preparing the call/i);
  });

  it("labels a simulated call as not placed", () => {
    const text = describeSession(
      session({ phase: "calling", attempts: [attempt("a", "simulated")] }),
    );
    expect(text).toMatch(/simulated and was not placed/i);
  });

  it("says no call was placed after a cancel", () => {
    expect(describeSession(session({ phase: "cancelled" }))).toMatch(/No call was placed/i);
  });
});

describe("log line", () => {
  it("counts initiated calls without claiming delivery", () => {
    const line = sessionLogLine(
      session({ phase: "completed", attempts: [attempt("a", "dialing"), attempt("b", "connected")] }),
    );
    expect(line).toBe("SOS session · 2 calls initiated");
  });

  it("marks a test run as no call placed", () => {
    const line = sessionLogLine(
      session({ phase: "completed", attempts: [attempt("a", "simulated")] }),
    );
    expect(line).toBe("SOS session · test mode, no call placed");
  });

  it("marks a cancel before calling", () => {
    expect(sessionLogLine(session({ phase: "cancelled" }))).toBe(
      "SOS session · cancelled before calling",
    );
  });
});

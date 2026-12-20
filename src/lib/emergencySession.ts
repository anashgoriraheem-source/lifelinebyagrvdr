/**
 * Pure state and decisions for the emergency SOS workflow.
 *
 * Everything in this file is deliberately free of browser APIs so the countdown,
 * call ordering, escalation and readiness rules can be unit tested. The screen
 * component owns the clock, audio and native bridge; this module only answers
 * "what should happen next".
 *
 * Truthfulness rules baked in here:
 *  - A call attempt is never reported as connected unless a native call-state
 *    callback said so.
 *  - A browser cannot place a call silently, so `web` attempts are stored as
 *    `manual` and the UI must show the dial button instead of a success claim.
 *  - The public emergency services number is never part of the automatic plan.
 */
import type { Contact } from "./types";
import { isValidPhone } from "./sos";

export type SosPhase = "countdown" | "calling" | "completed" | "cancelled";

export type SosCallStatus =
  | "dialing"
  | "ringing"
  | "connected"
  | "ended"
  | "failed"
  | "unavailable"
  | "manual"
  | "simulated";

/**
 * Interpret a phone-state callback from the Android receiver. Only an explicit
 * `connected` event may claim an active call. Android's `offhook` state starts
 * while an outgoing call is still dialling or ringing, so it is kept as
 * "dialling" with an explicit unconfirmed note rather than treated as answered.
 */
export function callStateUpdate(
  state: string,
): { status: SosCallStatus; detail: string } | null {
  switch (state) {
    case "ringing":
      return {
        status: "ringing",
        detail:
          "The phone reports the call is ringing. The phone network has not confirmed that it was answered.",
      };
    case "offhook":
      return {
        status: "dialing",
        detail:
          "The phone reports the line is off the hook. The phone network has not confirmed that the call was answered.",
      };
    case "connected":
      return {
        status: "connected",
        detail: "A native call-state callback reported an active call.",
      };
    case "ended":
    case "idle":
    case "disconnected":
      return { status: "ended", detail: "Call ended." };
    default:
      return null;
  }
}

export interface SosCallAttempt {
  /** Stable id for React keys and log rows. */
  id: string;
  contactId: string | null;
  name: string;
  phone: string;
  at: number;
  status: SosCallStatus;
  /** Plain-language explanation shown under the contact. */
  detail: string;
  /** True only when the Android plugin reported the dial intent succeeded. */
  native: boolean;
}

export interface SosSessionState {
  id: string;
  startedAt: number;
  /** Absolute epoch ms. The countdown is derived from this, never from a tick count. */
  deadline: number;
  countdownSeconds: number;
  phase: SosPhase;
  muted: boolean;
  attempts: SosCallAttempt[];
  activeContactId: string | null;
  /** Set when the session could not do what the person configured. */
  error: string | null;
  testMode: boolean;
  /** The location fix captured when the session started, if any. */
  locationAtStart: { lat: number; lng: number; accuracy: number; at: number } | null;
}

export const SOS_MIN_COUNTDOWN = 5;
export const SOS_MAX_COUNTDOWN = 60;
export const SOS_DEFAULT_COUNTDOWN = 15;
export const SOS_MAX_CALL_CONTACTS = 5;

/** Clamp a configured countdown to the range the UI offers. */
export function clampCountdown(seconds: number) {
  if (!Number.isFinite(seconds)) return SOS_DEFAULT_COUNTDOWN;
  return Math.min(SOS_MAX_COUNTDOWN, Math.max(SOS_MIN_COUNTDOWN, Math.round(seconds)));
}

/** Whole seconds left, rounded up so "1" is shown for the final second. */
export function remainingSeconds(deadline: number, now: number) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

/** 0 at the start, 1 when the deadline is reached. Safe for a 0-length window. */
export function countdownProgress(startedAt: number, deadline: number, now: number) {
  const span = deadline - startedAt;
  if (span <= 0) return 1;
  return Math.min(1, Math.max(0, (now - startedAt) / span));
}

export function formatCountdown(totalSeconds: number) {
  const s = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(s / 60);
  const seconds = s % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function newSosSession(input: {
  now: number;
  countdownSeconds: number;
  testMode: boolean;
  id?: string;
  location?: { lat: number; lng: number; accuracy: number; at: number } | null;
}): SosSessionState {
  const countdownSeconds = clampCountdown(input.countdownSeconds);
  return {
    id: input.id ?? `sos-${input.now}-${Math.random().toString(36).slice(2, 8)}`,
    startedAt: input.now,
    deadline: input.now + countdownSeconds * 1000,
    countdownSeconds,
    phase: "countdown",
    muted: false,
    attempts: [],
    activeContactId: null,
    error: null,
    testMode: input.testMode,
    locationAtStart: input.location ?? null,
  };
}

/**
 * The people who may be called, in escalation order. The primary contact always
 * comes first; everyone else keeps the order the person arranged in Contacts.
 * Contacts with calling disabled or an unparseable number are never dialled.
 */
export function callCandidates(contacts: Contact[], primaryContactId?: string | null) {
  const callable = contacts.filter((c) => c.call && isValidPhone(c.phone));
  const primary = primaryContactId
    ? callable.find((c) => c.id === primaryContactId)
    : undefined;
  const ordered = primary ? [primary, ...callable.filter((c) => c.id !== primary.id)] : callable;
  return ordered.slice(0, SOS_MAX_CALL_CONTACTS);
}

/** The next contact that has not been attempted in this session. */
export function nextCallContact(
  contacts: Contact[],
  primaryContactId: string | null | undefined,
  attempts: SosCallAttempt[],
) {
  const attempted = new Set(attempts.map((a) => a.contactId).filter(Boolean));
  return callCandidates(contacts, primaryContactId).find((c) => !attempted.has(c.id)) ?? null;
}

/**
 * Escalation is only offered when the platform can observe a call ending. A
 * browser cannot, so the caller passes `callStateAvailable: false` and no
 * automatic escalation is scheduled (the UI offers the next contact manually).
 */
export function escalationDue(input: {
  now: number;
  lastAttemptAt: number | null;
  delaySeconds: number;
  callStateAvailable: boolean;
  hasNextContact: boolean;
  lastStatus?: SosCallStatus | null;
}) {
  if (!input.callStateAvailable || !input.hasNextContact) return false;
  if (input.lastAttemptAt === null) return false;
  if (
    input.lastStatus === "dialing" ||
    input.lastStatus === "ringing" ||
    input.lastStatus === "connected"
  )
    return false;
  return input.now - input.lastAttemptAt >= Math.max(5, input.delaySeconds) * 1000;
}

export interface SosReadiness {
  /** False when pressing SOS cannot reach a person at all. */
  ready: boolean;
  /** Reasons that must be fixed before relying on the workflow. */
  blockers: string[];
  /** Honest limitations that do not stop the countdown. */
  warnings: string[];
}

/**
 * What the emergency dashboard reports before anything happens. It never claims
 * a capability the current platform does not have.
 */
export function sosReadiness(input: {
  contacts: Contact[];
  primaryContactId?: string | null;
  autoCallConsent: boolean;
  autoCallEnabled: boolean;
  nativeDirectCall: boolean;
  locationGranted: boolean;
  notificationsGranted: boolean;
  testMode: boolean;
}): SosReadiness {
  const blockers: string[] = [];
  const warnings: string[] = [];
  const candidates = callCandidates(input.contacts, input.primaryContactId);

  if (!candidates.length) {
    blockers.push("Add at least one trusted contact with a valid phone number and calling enabled.");
  }
  if (input.autoCallEnabled && !input.autoCallConsent) {
    blockers.push("Automatic calling needs explicit consent before it can run.");
  }
  if (input.autoCallEnabled && !input.nativeDirectCall) {
    warnings.push(
      "This browser cannot place a call by itself. The countdown ends on a large call button instead.",
    );
  }
  if (!input.autoCallEnabled) {
    warnings.push(
      "Automatic calling is off. After the countdown Lifeline will show a one-tap call button.",
    );
  }
  if (!input.locationGranted) {
    warnings.push("Location permission is not granted, so no position can be shared.");
  }
  if (!input.notificationsGranted) {
    warnings.push(
      "Notifications are not allowed. A background countdown cannot show its status notification.",
    );
  }
  if (input.testMode) {
    warnings.push("Test mode is on: no real call will be placed.");
  }
  return { ready: blockers.length === 0, blockers, warnings };
}

/** The honest one-line state of a session, used in the screen and in logs. */
export function describeSession(session: SosSessionState) {
  const last = session.attempts[session.attempts.length - 1];
  switch (session.phase) {
    case "countdown":
      return `Counting down. ${remainingSeconds(session.deadline, Date.now())} seconds left.`;
    case "calling":
      if (!last) {
        return session.error
          ? `No call was placed. ${session.error}`
          : "Countdown finished. Preparing the call.";
      }
      switch (last.status) {
        case "dialing":
          return `Dialling ${last.name} through the phone app. Connection is not confirmed.`;
        case "ringing":
          return `The phone reports the call to ${last.name} is ringing. Connection is not confirmed.`;
        case "connected":
          return `The phone reports an active call with ${last.name}.`;
        case "ended":
          return `The call to ${last.name} ended.`;
        case "manual":
          return `The countdown finished. Call ${last.name} with the button below.`;
        case "simulated":
          return `Test mode: the call to ${last.name} was simulated and was not placed.`;
        case "unavailable":
          return `This device could not place the call to ${last.name}.`;
        case "failed":
          return `The call to ${last.name} failed. ${last.detail}`;
      }
      return "Preparing the call.";
    case "completed":
      return "Emergency session finished. No further calls will be placed.";
    case "cancelled":
      return "SOS cancelled. No call was placed.";
  }
}

/** Session summary for the device-local activity log (no free text, no location). */
export function sessionLogLine(session: SosSessionState) {
  const placed = session.attempts.filter(
    (a) => a.status === "dialing" || a.status === "ringing" || a.status === "connected",
  );
  const simulated = session.attempts.some((a) => a.status === "simulated");
  const outcome =
    session.phase === "cancelled"
      ? "cancelled before calling"
      : placed.length
        ? `${placed.length} call${placed.length === 1 ? "" : "s"} initiated`
        : simulated
          ? "test mode, no call placed"
          : "no call placed";
  return `SOS session · ${outcome}`;
}

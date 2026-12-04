/**
 * Emergency session state machine.
 *
 * The AI can raise this machine into POTENTIAL_EMERGENCY, but it can never mark
 * a session RESOLVED. Only a person's explicit "I'm safe" or a completed SOS
 * workflow can close it, because silence or a finished chat is not evidence of
 * safety.
 *
 * Pure functions only: the React store mirrors the result, and the same
 * transitions are unit-tested without a browser.
 */
import type { TriageLevel } from "./triage";

export type EmergencyState =
  | "IDLE"
  | "MONITORING"
  | "POTENTIAL_EMERGENCY"
  | "EMERGENCY_CONFIRMED_BY_USER"
  | "SOS_INITIATED"
  | "CONTACTING_EMERGENCY_SERVICES"
  | "CONTACTS_NOTIFIED"
  | "AWAITING_RESPONSE"
  | "CANCELLED"
  | "RESOLVED"
  | "CONNECTION_FAILURE";

export type EmergencyEvent =
  | { type: "signal"; at: number; level: TriageLevel; incidentId?: string }
  | { type: "clarified"; at: number }
  | { type: "user-confirmed"; at: number }
  | { type: "user-dismissed"; at: number; reason?: string }
  | { type: "sos-started"; at: number; testMode: boolean }
  | { type: "dial-prompted"; at: number }
  | { type: "contacts-queued"; at: number; count: number }
  | { type: "contacts-failed"; at: number; reason: string }
  | { type: "cancelled"; at: number; reason: string }
  | { type: "resolved"; at: number }
  | { type: "connection-lost"; at: number }
  | { type: "connection-restored"; at: number }
  | { type: "reset"; at: number };

export interface EmergencyTransition {
  at: number;
  from: EmergencyState;
  to: EmergencyState;
  event: EmergencyEvent["type"];
  note?: string;
}

export interface EmergencySession {
  state: EmergencyState;
  incidentId: string | null;
  level: TriageLevel;
  startedAt: number | null;
  updatedAt: number | null;
  lastSignalAt: number | null;
  testMode: boolean;
  contactsQueued: number;
  lastError: string | null;
  history: EmergencyTransition[];
}

export const INITIAL_EMERGENCY_SESSION: EmergencySession = {
  state: "IDLE",
  incidentId: null,
  level: 0,
  startedAt: null,
  updatedAt: null,
  lastSignalAt: null,
  testMode: false,
  contactsQueued: 0,
  lastError: null,
  history: [],
};

const ACTIVE: EmergencyState[] = [
  "POTENTIAL_EMERGENCY",
  "EMERGENCY_CONFIRMED_BY_USER",
  "SOS_INITIATED",
  "CONTACTING_EMERGENCY_SERVICES",
  "CONTACTS_NOTIFIED",
  "AWAITING_RESPONSE",
];

const CLOSED: EmergencyState[] = ["IDLE", "CANCELLED", "RESOLVED"];

export function isActiveEmergency(state: EmergencyState) {
  return ACTIVE.includes(state);
}

export function isClosedEmergency(state: EmergencyState) {
  return CLOSED.includes(state);
}

/** No more than this many transitions are kept for display. */
const MAX_HISTORY = 40;

function nextId(at: number) {
  return `emg-${at}-${Math.random().toString(36).slice(2, 8)}`;
}

function move(
  session: EmergencySession,
  to: EmergencyState,
  event: EmergencyEvent,
  note?: string,
): EmergencySession {
  const history = [
    ...session.history,
    { at: event.at, from: session.state, to, event: event.type, note },
  ].slice(-MAX_HISTORY);
  return { ...session, state: to, updatedAt: event.at, history };
}

/**
 * Apply one event. Unknown or out-of-order events are ignored (the same session
 * is returned), which makes duplicate alarms and double taps harmless.
 */
export function applyEmergencyEvent(
  session: EmergencySession,
  event: EmergencyEvent,
): EmergencySession {
  switch (event.type) {
    case "signal": {
      // A weak signal never creates a new incident over an active one.
      if (isActiveEmergency(session.state)) {
        if (event.level <= session.level) {
          return { ...session, lastSignalAt: event.at };
        }
        return move(
          { ...session, level: event.level, lastSignalAt: event.at },
          event.level >= 3 ? "POTENTIAL_EMERGENCY" : session.state,
          event,
          `escalated to level ${event.level}`,
        );
      }
      if (event.level >= 2) {
        const previousClosed = session.state === "CANCELLED" || session.state === "RESOLVED";
        const incidentId =
          event.incidentId ??
          (previousClosed ? nextId(event.at) : session.incidentId) ??
          nextId(event.at);
        return move(
          {
            ...session,
            incidentId,
            level: event.level,
            startedAt: session.startedAt ?? event.at,
            lastSignalAt: event.at,
            lastError: null,
          },
          "POTENTIAL_EMERGENCY",
          event,
          event.level >= 3 ? "level 3 warning signs" : "level 2 concern",
        );
      }
      // Level 0/1 keeps the machine idle or monitoring, never an incident.
      return move(
        {
          ...session,
          level: event.level,
          lastSignalAt: event.at,
          incidentId: null,
          startedAt: null,
        },
        "MONITORING",
        event,
        "no emergency warning sign",
      );
    }
    case "clarified": {
      if (session.state === "POTENTIAL_EMERGENCY" || session.state === "MONITORING") {
        return move({ ...session, incidentId: null, level: 0 }, "IDLE", event, "clarified");
      }
      return session;
    }
    case "user-confirmed": {
      if (!isActiveEmergency(session.state)) return session;
      return move(session, "EMERGENCY_CONFIRMED_BY_USER", event);
    }
    case "user-dismissed": {
      if (!isActiveEmergency(session.state)) return session;
      return move(
        { ...session, lastError: null },
        "CANCELLED",
        event,
        event.reason ?? "person reported they are safe",
      );
    }
    case "sos-started": {
      if (!isActiveEmergency(session.state) && session.state !== "IDLE") return session;
      return move(
        {
          ...session,
          incidentId: session.incidentId ?? nextId(event.at),
          startedAt: session.startedAt ?? event.at,
          testMode: event.testMode,
        },
        "SOS_INITIATED",
        event,
        event.testMode ? "test mode: nothing is sent" : undefined,
      );
    }
    case "dial-prompted": {
      if (session.state !== "EMERGENCY_CONFIRMED_BY_USER" && session.state !== "SOS_INITIATED")
        return session;
      return move(session, "CONTACTING_EMERGENCY_SERVICES", event);
    }
    case "contacts-queued": {
      if (!isActiveEmergency(session.state)) return session;
      return move({ ...session, contactsQueued: event.count }, "CONTACTS_NOTIFIED", event);
    }
    case "contacts-failed": {
      if (!isActiveEmergency(session.state)) return session;
      return move(
        { ...session, lastError: event.reason, contactsQueued: 0 },
        "AWAITING_RESPONSE",
        event,
        event.reason,
      );
    }
    case "cancelled": {
      if (isClosedEmergency(session.state)) return session;
      return move({ ...session, lastError: null }, "CANCELLED", event, event.reason);
    }
    case "resolved": {
      // Only an explicit user/SOS completion reaches here. The AI never does.
      if (session.state === "RESOLVED") return session;
      return move(session, "RESOLVED", event);
    }
    case "connection-lost": {
      if (!isActiveEmergency(session.state)) return session;
      return move(session, "CONNECTION_FAILURE", event, "live connection lost");
    }
    case "connection-restored": {
      if (session.state !== "CONNECTION_FAILURE") return session;
      // Return to the last known active step without claiming anything was sent.
      return move(session, "AWAITING_RESPONSE", event, "connection restored");
    }
    case "reset": {
      return { ...INITIAL_EMERGENCY_SESSION, history: session.history };
    }
  }
}

/** One honest line for the UI. Never claims a call or message was delivered. */
export function describeEmergencyState(session: EmergencySession): string {
  switch (session.state) {
    case "IDLE":
      return "No emergency session is active.";
    case "MONITORING":
      return "Lifeline is listening for warning signs in this conversation.";
    case "POTENTIAL_EMERGENCY":
      return "Possible emergency described. Call your emergency number now; nothing has been sent automatically.";
    case "EMERGENCY_CONFIRMED_BY_USER":
      return "You confirmed this is an emergency. Call your emergency number now.";
    case "SOS_INITIATED":
      return session.testMode
        ? "Test SOS session. No call or message is placed."
        : "SOS started. Nothing is reported as delivered until the phone confirms it.";
    case "CONTACTING_EMERGENCY_SERVICES":
      return "The phone app was opened to dial. A call is not confirmed by this screen.";
    case "CONTACTS_NOTIFIED":
      return session.contactsQueued > 0
        ? `Contact workflow queued for ${session.contactsQueued} contact(s). Delivery is confirmed only by the provider.`
        : "Contact workflow requested.";
    case "AWAITING_RESPONSE":
      return "Waiting for a person or provider response. Absence of a reply is not safety.";
    case "CANCELLED":
      return "Emergency session cancelled by the user. Messages already sent cannot be recalled.";
    case "RESOLVED":
      return "Emergency session closed. This is not a medical assessment.";
    case "CONNECTION_FAILURE":
      return "Connection lost. Offline first-aid guidance and SOS remain available.";
  }
}

/** Persist across reloads within this tab; deliberately not a long-term record. */
const STORAGE_KEY = "lifeline:emergency-session:v1";

export function saveEmergencySession(session: EmergencySession) {
  if (typeof window === "undefined") return;
  try {
    if (session.state === "IDLE") window.sessionStorage.removeItem(STORAGE_KEY);
    else window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Storage can be blocked; the in-memory store still works.
  }
}

export function loadEmergencySession(): EmergencySession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<EmergencySession>;
    if (!parsed || typeof parsed.state !== "string") return null;
    if (!isActiveEmergency(parsed.state as EmergencyState)) return null;
    return {
      ...INITIAL_EMERGENCY_SESSION,
      ...parsed,
      history: Array.isArray(parsed.history) ? parsed.history.slice(-MAX_HISTORY) : [],
    } as EmergencySession;
  } catch {
    return null;
  }
}

import { useCallback, useEffect, useReducer } from "react";
import {
  INITIAL_EMERGENCY_SESSION,
  applyEmergencyEvent,
  describeEmergencyState,
  isActiveEmergency,
  loadEmergencySession,
  saveEmergencySession,
  type EmergencyEvent,
  type EmergencySession,
} from "@/lib/emergencyOrchestrator";
import type { TriageLevel } from "@/lib/triage";

function reduce(session: EmergencySession, event: EmergencyEvent) {
  return applyEmergencyEvent(session, event);
}

function initial() {
  return loadEmergencySession() ?? INITIAL_EMERGENCY_SESSION;
}

/**
 * The browser-side view of the emergency state machine. It persists across a
 * reload within this tab and can only be closed by an explicit person action —
 * the assistant never resolves it.
 */
export function useEmergencySession() {
  const [session, dispatch] = useReducer(reduce, undefined, initial);

  useEffect(() => {
    saveEmergencySession(session);
  }, [session]);

  const signal = useCallback((level: TriageLevel, incidentId?: string) => {
    dispatch({ type: "signal", at: Date.now(), level, incidentId });
  }, []);

  const markSafe = useCallback((reason = "person reported they are safe") => {
    dispatch({ type: "user-dismissed", at: Date.now(), reason });
  }, []);

  const startSos = useCallback((testMode: boolean) => {
    dispatch({ type: "sos-started", at: Date.now(), testMode });
  }, []);

  const dialPrompted = useCallback(() => {
    dispatch({ type: "dial-prompted", at: Date.now() });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: "reset", at: Date.now() });
  }, []);

  return {
    session,
    active: isActiveEmergency(session.state),
    status: describeEmergencyState(session),
    signal,
    markSafe,
    startSos,
    dialPrompted,
    reset,
  };
}

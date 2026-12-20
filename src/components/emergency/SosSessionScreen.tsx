import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Loader2,
  MapPin,
  Phone,
  PhoneOff,
  ShieldAlert,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useApp } from "@/hooks/useApp";
import { useNow } from "@/hooks/useNow";
import {
  addSosAttempt,
  appStore,
  cancelSos,
  closeSos,
  completeSos,
  emergencyNumbers,
  setSosMuted,
  updateLastSosAttempt,
  updateSos,
} from "@/lib/store";
import {
  callStateUpdate,
  countdownProgress,
  describeSession,
  escalationDue,
  formatCountdown,
  nextCallContact,
  remainingSeconds,
  type SosCallAttempt,
  type SosCallStatus,
} from "@/lib/emergencySession";
import { setSirenMuted, startSiren, stopSiren } from "@/lib/siren";
import { telHref } from "@/lib/sos";
import { startTracking } from "@/lib/location";
import {
  getCapabilities,
  onNativeEvent,
  placeEmergencyCall,
  setNativeAlarmMuted,
  startNativeSession,
  stopNativeSession,
  WEB_CAPABILITIES,
  type NativeCapabilities,
} from "@/lib/native";
import type { Contact } from "@/lib/types";

const statusCopy: Record<SosCallStatus, string> = {
  dialing: "Call requested — connection not confirmed",
  ringing: "Ringing — answer not confirmed",
  connected: "A native call-state callback reported this call is active",
  ended: "Call ended",
  failed: "Call could not be started",
  unavailable: "This device cannot place the call",
  manual: "Waiting for you to press call",
  simulated: "Simulated in test mode",
};

function attemptFor(
  contact: Contact,
  status: SosCallStatus,
  detail: string,
  native: boolean,
): SosCallAttempt {
  return {
    id: `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    contactId: contact.id,
    name: contact.name,
    phone: contact.phone,
    at: Date.now(),
    status,
    detail,
    native,
  };
}

/**
 * Full-screen emergency session.
 *
 * The countdown is derived from an absolute deadline on every tick, so it stays
 * correct when the tab is hidden, the route changes or the device wakes. On
 * Android the same session is mirrored into a foreground service; the web build
 * says plainly that it cannot run in the background.
 */
export function SosSessionScreen() {
  const sos = useApp((s) => s.sos);
  const contacts = useApp((s) => s.contacts);
  const primaryContactId = useApp((s) => s.primaryContactId);
  const alarmSound = useApp((s) => s.alarmSound);
  const alarmVibration = useApp((s) => s.alarmVibration);
  const autoCallConsent = useApp((s) => s.autoCallConsent);
  const autoCallEnabled = useApp((s) => s.autoCallEnabled);
  const escalationSeconds = useApp((s) => s.escalationSeconds);
  const shareLocation = useApp((s) => s.shareLocation);
  const locationStatus = useApp((s) => s.location.status);
  const fix = useApp((s) => s.location.fix);
  const emergency = useApp(emergencyNumbers);
  const now = useNow(200);
  const [caps, setCaps] = useState<NativeCapabilities>(WEB_CAPABILITIES);
  const [nativeNote, setNativeNote] = useState<string | null>(null);
  const [nativeActive, setNativeActive] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const nativeStarted = useRef<string | null>(null);
  const callingStarted = useRef<string | null>(null);
  const closed = useRef(false);

  const primary = useMemo(() => {
    const callable = contacts.filter((c) => c.call && c.phone.trim().length > 0);
    return callable.find((c) => c.id === primaryContactId) ?? callable[0] ?? null;
  }, [contacts, primaryContactId]);

  useEffect(() => {
    void getCapabilities().then(setCaps);
  }, []);

  // Scroll lock + initial focus. The cancel button is focused on purpose: a
  // keyboard user must be able to stop the countdown without hunting.
  useEffect(() => {
    if (!sos) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const screen = document.querySelector<HTMLElement>(".ll-sos-screen");
    screen?.scrollTo({ top: 0 });
    const id = window.setTimeout(() => cancelRef.current?.focus({ preventScroll: true }), 50);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(id);
    };
  }, [sos?.id]);

  // Start live location only with the person's saved consent. A denied
  // permission is shown as denied; nothing is invented.
  useEffect(() => {
    if (!sos || sos.phase !== "countdown") return;
    if (shareLocation && locationStatus === "idle") startTracking();
  }, [sos?.id, sos?.phase, shareLocation, locationStatus]);

  // Alarm loop: sound and vibration follow their own switches. Muting silences
  // the alarm without touching the countdown or the session.
  useEffect(() => {
    if (!sos) return;
    if (sos.phase === "countdown" && !sos.muted) {
      startSiren({ sound: alarmSound, vibration: alarmVibration });
    } else {
      stopSiren();
    }
    return () => stopSiren();
  }, [sos?.id, sos?.phase, sos?.muted, alarmSound, alarmVibration]);

  // Mirror the session into the Android foreground service once per session.
  useEffect(() => {
    if (!sos || nativeStarted.current === sos.id) return;
    nativeStarted.current = sos.id;
    const callable = contacts
      .filter((c) => c.call)
      .map((c) => ({ id: c.id, name: c.name, phone: c.phone }));
    void startNativeSession({
      countdownSeconds: Math.max(0, Math.round((sos.deadline - Date.now()) / 1000)),
      contacts: callable,
      alarmSound,
      vibration: alarmVibration,
      autoCall: autoCallEnabled && autoCallConsent,
      includeLocation: shareLocation,
      testMode: sos.testMode,
      escalationSeconds,
      title: sos.testMode ? "Lifeline test SOS" : "Lifeline SOS active",
      body: sos.testMode
        ? "Test mode — no call will be placed."
        : "The countdown is running. Open Lifeline to cancel.",
    }).then((result) => {
      setNativeActive(result.running);
      if (!result.running && result.reason) setNativeNote(result.reason);
    });
  }, [sos?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // A finished screen is a fresh start for the next session.
  useEffect(() => {
    closed.current = false;
    if (!sos) {
      nativeStarted.current = null;
      callingStarted.current = null;
    }
  }, [sos?.id]);

  // Native call-state events are the only source allowed to say "connected".
  useEffect(() => {
    return onNativeEvent((event) => {
      if (event.type !== "call-state" || !event.state) return;
      const session = appStore.state.sos;
      if (!session || session.phase !== "calling") return;
      const last = session.attempts[session.attempts.length - 1];
      if (!last) return;
      if (event.contactId && last.contactId && event.contactId !== last.contactId) return;
      const update = callStateUpdate(event.state);
      if (!update) return;
      updateLastSosAttempt({ status: update.status, detail: update.detail });
    });
  }, []);

  const callContact = useCallback(
    async (contact: Contact, testMode: boolean) => {
      if (testMode) {
        addSosAttempt(
          attemptFor(contact, "simulated", "Test mode: the call was not placed.", false),
        );
        return;
      }
      const result = await placeEmergencyCall({
        phone: contact.phone,
        contactName: contact.name,
        testMode: false,
      });
      if (result.ok) {
        addSosAttempt(attemptFor(contact, "dialing", result.detail, true));
      } else {
        const status: SosCallStatus = result.code === "web-cannot-dial" ? "manual" : "failed";
        addSosAttempt(attemptFor(contact, status, result.reason, result.mode === "native"));
      }
    },
    [],
  );

  const beginCalling = useCallback(async () => {
    const state = appStore.state;
    const session = state.sos;
    if (!session || session.phase !== "countdown") return;
    if (callingStarted.current === session.id) return;
    callingStarted.current = session.id;
    stopSiren();
    updateSos({ phase: "calling" });
    const next = nextCallContact(state.contacts, state.primaryContactId, []);
    if (!next) {
      updateSos({
        phase: "calling",
        error: "No trusted contact with a valid number is saved. Call someone directly.",
      });
      return;
    }
    if (session.testMode) {
      await callContact(next, true);
      return;
    }
    if (!state.autoCallEnabled || !state.autoCallConsent) {
      addSosAttempt(
        attemptFor(
          next,
          "manual",
          "Automatic calling is off. Press the call button to open your phone app.",
          false,
        ),
      );
      return;
    }
    // When the Android foreground service is running it owns the dial, so the
    // app can be closed and the call still happens at the deadline. In a
    // browser (or if the service failed to start) the page dials instead.
    if (nativeActive && caps.backgroundService) {
      addSosAttempt(
        attemptFor(
          next,
          "dialing",
          "The Android emergency service is placing this call. Connection is not guaranteed.",
          true,
        ),
      );
      return;
    }
    await callContact(next, false);
  }, [callContact, nativeActive, caps.backgroundService]);

  // Deadline check. Runs on every tick and immediately after a resume, so a
  // throttled interval in a background tab cannot extend the countdown.
  const left = sos ? remainingSeconds(sos.deadline, now) : 0;
  useEffect(() => {
    if (!sos || sos.phase !== "countdown") return;
    if (left <= 0) void beginCalling();
  }, [sos?.id, sos?.phase, left, beginCalling]);

  // Escalation is offered only when the native layer can observe call state.
  useEffect(() => {
    if (!sos || sos.phase !== "calling" || !caps.callState) return;
    const id = window.setInterval(() => {
      const state = appStore.state;
      const session = state.sos;
      if (!session || session.phase !== "calling") return;
      const last = session.attempts[session.attempts.length - 1];
      const next = nextCallContact(state.contacts, state.primaryContactId, session.attempts);
      if (
        next &&
        escalationDue({
          now: Date.now(),
          lastAttemptAt: last?.at ?? null,
          delaySeconds: state.escalationSeconds,
          callStateAvailable: caps.callState,
          hasNextContact: Boolean(next),
          lastStatus: last?.status ?? null,
        })
      ) {
        void callContact(next, session.testMode);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [sos?.phase, sos?.attempts.length, caps.callState, escalationSeconds, callContact]);

  // Stop the native session when the person closes a finished screen.
  useEffect(() => {
    if (!sos) return;
    if (sos.phase === "cancelled" || sos.phase === "completed") {
      void stopNativeSession();
      setNativeAlarmMuted(true);
    }
  }, [sos?.phase]);

  if (!sos) return null;

  const progress = countdownProgress(sos.startedAt, sos.deadline, now);
  const last = sos.attempts[sos.attempts.length - 1] ?? null;
  const remainingContacts = nextCallContact(contacts, primaryContactId, sos.attempts);
  const tone =
    sos.phase === "countdown"
      ? "countdown"
      : sos.phase === "calling"
        ? "calling"
        : sos.phase === "cancelled"
          ? "cancelled"
          : "completed";

  const finish = () => {
    if (closed.current) return;
    closed.current = true;
    stopSiren();
    void stopNativeSession();
    if (sos.phase === "countdown") {
      cancelSos("Closed before the countdown finished");
    }
    closeSos();
  };

  const callPrimaryNow = () => {
    if (!primary) return;
    if (sos.testMode) {
      addSosAttempt(
        attemptFor(primary, "simulated", "Test mode: the call was not placed.", false),
      );
      return;
    }
    window.location.href = telHref(primary.phone);
    if (!last) {
      addSosAttempt(
        attemptFor(primary, "manual", "Opened the phone dialer from the SOS screen.", false),
      );
    }
  };

  const RING = 2 * Math.PI * 86;

  return (
    <div
      className={`ll-sos-screen ll-sos-${tone}`}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="ll-sos-title"
      aria-describedby="ll-sos-status"
    >
      <div className="ll-sos-inner">
        <header className="ll-sos-head">
          <span className="ll-sos-badge">
            <ShieldAlert aria-hidden="true" /> {sos.testMode ? "TEST SOS" : "EMERGENCY SOS"}
          </span>
          <h1 id="ll-sos-title" className="ll-sos-title">
            {sos.phase === "countdown"
              ? "Help is being prepared"
              : sos.phase === "calling"
                ? "Emergency call"
                : sos.phase === "cancelled"
                  ? "SOS cancelled"
                  : "Session finished"}
          </h1>
          <p id="ll-sos-status" className="ll-sos-status" aria-live="polite">
            {describeSession(sos)}
          </p>
        </header>

        {sos.testMode && (
          <p className="ll-sos-test" role="note">
            Test mode is on. No real call will be placed and no contact will be contacted.
          </p>
        )}

        {sos.phase === "countdown" && (
          <div className="ll-count">
            <div className="ll-count-ring" aria-hidden="true">
              <svg viewBox="0 0 200 200">
                <circle className="ll-ring-track" cx="100" cy="100" r="86" />
                <circle
                  className="ll-ring-value"
                  cx="100"
                  cy="100"
                  r="86"
                  strokeDasharray={RING}
                  strokeDashoffset={RING * (1 - progress)}
                />
              </svg>
              <span className="ll-count-number">{formatCountdown(left)}</span>
            </div>
            <p className="ll-count-label">
              {primary ? (
                <>
                  Calling <strong>{primary.name}</strong> when this reaches zero
                </>
              ) : (
                <>No trusted contact is saved</>
              )}
            </p>
            <p className="ll-count-sub">
              {sos.muted
                ? "Alarm silenced — the countdown is still running."
                : "The alarm is sounding so people nearby can hear you."}
            </p>
            <div className="ll-count-actions">
              <button
                type="button"
                className="ll-btn ll-btn-ghost-light"
                onClick={() => {
                  const next = !sos.muted;
                  setSosMuted(next);
                  setSirenMuted(next);
                  void setNativeAlarmMuted(next);
                }}
              >
                {sos.muted ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
                {sos.muted ? "Unsilence alarm" : "Silence alarm"}
              </button>
              <button
                type="button"
                className="ll-btn ll-btn-outline-light"
                onClick={() => void beginCalling()}
              >
                <Phone aria-hidden="true" /> Call now
              </button>
            </div>
            <button
              ref={cancelRef}
              type="button"
              className="ll-btn ll-btn-cancel"
              onClick={() => {
                stopSiren();
                void stopNativeSession();
                cancelSos("Cancelled during the countdown");
              }}
            >
              <X aria-hidden="true" /> Cancel SOS — I’m safe
            </button>
            <p className="ll-sos-hint">
              Cancelling stops the countdown, the alarm and any further automatic call or message.
              A message that has already been sent cannot be recalled.
            </p>
          </div>
        )}

        {sos.phase === "calling" && (
          <div className="ll-calling">
            <div className={`ll-call-orb ll-call-${last?.status ?? "idle"}`}>
              {last?.status === "dialing" ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : last?.status === "connected" ? (
                <Check aria-hidden="true" />
              ) : (
                <Phone aria-hidden="true" />
              )}
            </div>
            <p className="ll-call-name">{last?.name ?? primary?.name ?? "No contact called"}</p>
            <p className="ll-call-state" role="status">
              {last
                ? statusCopy[last.status]
                : sos.error
                  ? "No call was placed"
                  : "Preparing the call."}
            </p>
            {last?.detail && <p className="ll-call-detail">{last.detail}</p>}
            {!last && sos.error && (
              <p className="ll-sos-warning" role="alert">
                {sos.error}
              </p>
            )}
            {last?.status === "failed" && (
              <p className="ll-sos-warning" role="alert">
                The call was not placed. Use the dial button below or call the public emergency
                number for your country.
              </p>
            )}
            <div className="ll-call-actions">
              {last?.phone && (
                <a className="ll-btn ll-btn-call" href={telHref(last.phone)}>
                  <Phone aria-hidden="true" /> Open phone dialer
                </a>
              )}
              {emergency.general && (
                <a className="ll-btn ll-btn-call" href={telHref(emergency.general)}>
                  <Phone aria-hidden="true" /> Call {emergency.general} · emergency services
                </a>
              )}
              {remainingContacts && (
                <button
                  type="button"
                  className="ll-btn ll-btn-ghost-light"
                  onClick={() => void callContact(remainingContacts, sos.testMode)}
                >
                  <Phone aria-hidden="true" /> Call {remainingContacts.name}
                </button>
              )}
            </div>
            {!caps.callState && !sos.testMode && (
              <p className="ll-sos-hint">
                This device cannot confirm whether a call connected. Lifeline will not claim it did.
              </p>
            )}
            <div className="ll-loc-row">
              <MapPin aria-hidden="true" />
              <span>
                {fix
                  ? `Location captured ${new Date(fix.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} (±${Math.round(fix.accuracy)} m)`
                  : locationStatus === "denied"
                    ? "Location permission denied — no position is being shared."
                    : "No location fix yet — no position is being shared."}
              </span>
            </div>
            {nativeNote && <p className="ll-sos-hint">Native session: {nativeNote}</p>}
            <button
              type="button"
              className="ll-btn ll-btn-outline-light"
              onClick={() => {
                completeSos();
                void stopNativeSession();
              }}
            >
              <PhoneOff aria-hidden="true" /> End emergency session
            </button>
          </div>
        )}

        {(sos.phase === "cancelled" || sos.phase === "completed") && (
          <div className="ll-finished">
            <div className="ll-finished-icon">
              {sos.phase === "cancelled" ? <X aria-hidden="true" /> : <Check aria-hidden="true" />}
            </div>
            <ul className="ll-attempt-list">
              {sos.attempts.length === 0 && <li>No call was placed.</li>}
              {sos.attempts.map((a) => (
                <li key={a.id}>
                  <strong>{a.name}</strong> — {statusCopy[a.status]}
                </li>
              ))}
            </ul>
            <div className="ll-call-actions">
              {primary && (
                <button type="button" className="ll-btn ll-btn-ghost-light" onClick={callPrimaryNow}>
                  <Phone aria-hidden="true" /> Call {primary.name}
                </button>
              )}
              <button type="button" className="ll-btn ll-btn-outline-light" onClick={finish}>
                Close
              </button>
            </div>
          </div>
        )}

        {sos.phase !== "cancelled" && sos.phase !== "completed" && (
          <section className="ll-sos-contacts" aria-label="Trusted contacts">
            <h2>Trusted contacts</h2>
            <ul>
              {contacts.length === 0 && <li>No contacts saved yet.</li>}
              {contacts.map((c) => (
                <li key={c.id}>
                  <span>
                    {c.name}
                    {c.id === primary?.id && <em> · primary</em>}
                  </span>
                  {c.call ? (
                    <a href={telHref(c.phone)} aria-label={`Call ${c.name}`}>
                      <Phone aria-hidden="true" /> Call
                    </a>
                  ) : (
                    <span className="ll-muted">Calling off</span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {sos.phase !== "cancelled" && sos.phase !== "completed" && (
          <p className="ll-sos-escape">
            This screen stays open while the countdown runs. On Android a persistent notification
            keeps the session visible if you leave the app.
          </p>
        )}
      </div>
    </div>
  );
}

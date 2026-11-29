import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  BellRing,
  ChevronRight,
  MapPin,
  Phone,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Siren,
  TriangleAlert,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import { PressHoldSos } from "@/components/emergency/PressHoldSos";
import { useApp } from "@/hooks/useApp";
import { requestNotifications, usePermissions } from "@/hooks/usePermissions";
import { emergencyNumbers, set } from "@/lib/store";
import { callCandidates, sosReadiness } from "@/lib/emergencySession";
import { startTracking, stopTracking } from "@/lib/location";
import { startSiren, stopSiren } from "@/lib/siren";
import { getCapabilities, WEB_CAPABILITIES, type NativeCapabilities } from "@/lib/native";
import { STALE_FIX_MS } from "@/lib/sos";

export const Route = createFileRoute("/emergency")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Emergency · Lifeline" },
      {
        name: "description",
        content:
          "One press-and-hold SOS, trusted contacts, location status and emergency alarm controls.",
      },
    ],
  }),
  component: EmergencyHome,
});

function EmergencyHome() {
  const contacts = useApp((s) => s.contacts);
  const primaryContactId = useApp((s) => s.primaryContactId);
  const autoCallConsent = useApp((s) => s.autoCallConsent);
  const autoCallEnabled = useApp((s) => s.autoCallEnabled);
  const alarmSound = useApp((s) => s.alarmSound);
  const alarmVibration = useApp((s) => s.alarmVibration);
  const testMode = useApp((s) => s.emergencyTestMode);
  const countdownSeconds = useApp((s) => s.countdownSeconds);
  const shareLocation = useApp((s) => s.shareLocation);
  const location = useApp((s) => s.location);
  const permissions = usePermissions();
  const numbers = useApp(emergencyNumbers);
  const generalNumber = numbers.general?.trim() ?? "";
  const [caps, setCaps] = useState<NativeCapabilities>(WEB_CAPABILITIES);
  const [alarmTesting, setAlarmTesting] = useState(false);

  useEffect(() => {
    void getCapabilities().then(setCaps);
  }, []);

  useEffect(() => {
    if (!alarmTesting) return;
    const id = window.setTimeout(() => {
      stopSiren();
      setAlarmTesting(false);
    }, 3500);
    return () => {
      window.clearTimeout(id);
      stopSiren();
    };
  }, [alarmTesting]);

  const candidates = useMemo(
    () => callCandidates(contacts, primaryContactId),
    [contacts, primaryContactId],
  );
  const readiness = useMemo(
    () =>
      sosReadiness({
        contacts,
        primaryContactId,
        autoCallConsent,
        autoCallEnabled,
        nativeDirectCall: caps.directCall,
        locationGranted: permissions.location === "granted",
        notificationsGranted: permissions.notifications === "granted",
        testMode,
      }),
    [
      contacts,
      primaryContactId,
      autoCallConsent,
      autoCallEnabled,
      caps.directCall,
      permissions.location,
      permissions.notifications,
      testMode,
    ],
  );

  const fixIsStale = Boolean(location.fix && Date.now() - location.fix.at > STALE_FIX_MS);
  const locationLabel =
    location.status === "tracking" && location.fix
      ? `Live · ±${Math.round(location.fix.accuracy)} m${fixIsStale ? " (not current)" : ""}`
      : location.status === "denied"
        ? "Permission denied"
        : location.status === "unavailable"
          ? "Not supported"
          : location.status === "requesting"
            ? "Requesting permission…"
            : location.status === "error"
              ? "No fix available"
              : "Off";

  return (
    <main id="main-content" tabIndex={-1} className="ll-em">
      <div className="ll-em-shell ll-em-main">
        <div className="ll-em-statusbar" role="status">
          <span className={`dot ${readiness.ready ? "" : "warn"}`} aria-hidden="true" />
          {readiness.ready ? "Emergency mode ready" : "Emergency mode needs attention"}
          <strong>{candidates.length} contact{candidates.length === 1 ? "" : "s"}</strong>
        </div>

        <section className="ll-em-hero" aria-labelledby="sos-title">
          <h1 id="sos-title">Emergency help</h1>
          <p>
            Press and hold to start a {countdownSeconds}-second countdown. The alarm sounds, then
            Lifeline calls your primary contact.
          </p>
          <PressHoldSos />
          <Link to="/contacts" className="ll-em-btn ll-em-btn--ghost">
            <Users aria-hidden="true" className="size-4" />
            {contacts.length ? "Manage emergency contacts" : "Add your first contact"}
          </Link>
        </section>

        {!autoCallEnabled && (
          <div className="ll-em-banner" role="note">
            <TriangleAlert aria-hidden="true" className="size-5" />
            <span>
              <strong>Automatic calling is not set up</strong>
              After the countdown Lifeline will show a one-tap call button. Turn on automatic
              calling in Settings after giving explicit consent.
              <span className="mt-2 flex flex-wrap gap-2">
                <Link to="/settings" className="ll-em-btn">
                  Open settings <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </span>
            </span>
          </div>
        )}

        {readiness.blockers.length > 0 && (
          <div className="ll-em-banner" role="alert">
            <ShieldAlert aria-hidden="true" className="size-5" />
            <span>
              <strong>Before you rely on SOS</strong>
              <ul className="mt-1 list-disc ps-4">
                {readiness.blockers.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </span>
          </div>
        )}

        <div className="ll-em-grid">
          <Link to="/contacts" className="ll-em-card">
            <span className="ll-em-card-head">
              <Users aria-hidden="true" /> Emergency contacts
            </span>
            <span className="em-value">
              {candidates.length ? `${candidates.length} callable` : "None callable"}
            </span>
            <p>
              {candidates[0]
                ? `Primary: ${candidates[0].name}`
                : "Add a trusted person with a valid number."}
            </p>
          </Link>

          <div className="ll-em-card">
            <span className="ll-em-card-head">
              <MapPin aria-hidden="true" /> Location sharing
              <span className={`em-tag ${location.status === "tracking" ? "on" : "off"}`}>
                {location.status === "tracking" ? "On" : "Off"}
              </span>
            </span>
            <span className="em-value">{locationLabel}</span>
            <p>
              {shareLocation
                ? "Consented location may be included in your emergency message."
                : "Location is not shared until you allow it."}
            </p>
            <div className="ll-em-actions">
              {location.status === "tracking" ? (
                <button type="button" className="ll-em-btn" onClick={() => stopTracking()}>
                  Stop
                </button>
              ) : (
                <button type="button" className="ll-em-btn" onClick={() => startTracking()}>
                  Enable location
                </button>
              )}
              <Link to="/monitor" className="ll-em-btn ll-em-btn--ghost">
                Map
              </Link>
            </div>
          </div>

          <div className="ll-em-card">
            <span className="ll-em-card-head">
              <Siren aria-hidden="true" /> Emergency alarm
              <span className={`em-tag ${alarmSound ? "on" : "off"}`}>
                {alarmSound ? "Sound on" : "Silent"}
              </span>
            </span>
            <span className="em-value">
              {alarmSound ? "Audible siren" : "Silent mode"} ·{" "}
              {alarmVibration ? "vibration on" : "vibration off"}
            </span>
            <p>The alarm sounds during the countdown and can be silenced without cancelling SOS.</p>
            <div className="ll-em-actions">
              <button
                type="button"
                className="ll-em-btn"
                onClick={() => {
                  if (alarmTesting) {
                    stopSiren();
                    setAlarmTesting(false);
                  } else {
                    startSiren({ sound: alarmSound, vibration: alarmVibration });
                    setAlarmTesting(true);
                  }
                }}
              >
                {alarmSound ? <Volume2 aria-hidden="true" className="size-4" /> : <VolumeX aria-hidden="true" className="size-4" />}
                {alarmTesting ? "Stop test" : "Test alarm"}
              </button>
              <Link to="/settings" className="ll-em-btn ll-em-btn--ghost">
                Settings
              </Link>
            </div>
          </div>

          <Link to="/monitor" className="ll-em-card">
            <span className="ll-em-card-head">
              <Activity aria-hidden="true" /> Monitoring
              <span className="em-tag off">Page only</span>
            </span>
            <span className="em-value">Motion &amp; jolt</span>
            <p>
              Runs while the monitor page is open and sensor permission is granted. A sensor pattern
              is not proof of an accident.
            </p>
          </Link>
        </div>

        <section className="ll-em-section" aria-labelledby="perm-title">
          <h2 id="perm-title">Permissions &amp; capability</h2>
          <div className="ll-em-rows">
            <div className="ll-em-row">
              <MapPin aria-hidden="true" />
              <span className="grow">
                Location
                <small>
                  {permissions.location === "granted"
                    ? "Granted. A fix is used only when you enable sharing."
                    : permissions.location === "denied"
                      ? "Denied in this browser. Enable it in site settings."
                      : permissions.location === "prompt"
                        ? "Not requested yet."
                        : "This browser does not report location permission."}
                </small>
              </span>
              <span className={`em-tag ${permissions.location === "granted" ? "on" : "warn"}`}>
                {permissions.location}
              </span>
            </div>

            <div className="ll-em-row">
              <BellRing aria-hidden="true" />
              <span className="grow">
                Notifications
                <small>
                  {caps.native
                    ? "The Android app posts a persistent session notification."
                    : "A browser cannot keep a countdown visible when the app is closed."}
                </small>
              </span>
              {permissions.notifications === "granted" ? (
                <span className="em-tag on">granted</span>
              ) : permissions.notifications === "unsupported" ? (
                <span className="em-tag off">unsupported</span>
              ) : (
                <button
                  type="button"
                  className="ll-em-btn"
                  onClick={() => void requestNotifications()}
                >
                  Allow
                </button>
              )}
            </div>

            <div className="ll-em-row">
              <Phone aria-hidden="true" />
              <span className="grow">
                Direct phone calls
                <small>
                  {caps.native
                    ? caps.directCall
                      ? "The Android app can start a call with ACTION_CALL after CALL_PHONE is granted."
                      : "Native container found, but CALL_PHONE is not granted yet."
                    : "A web page cannot dial silently. Calls open the phone app."}
                </small>
              </span>
              <span className={`em-tag ${caps.directCall ? "on" : "off"}`}>
                {caps.directCall ? "native" : "manual"}
              </span>
            </div>

            <div className="ll-em-row">
              <ShieldCheck aria-hidden="true" />
              <span className="grow">
                Background session
                <small>
                  {caps.backgroundService
                    ? "Foreground service available. Android still applies battery and force-stop rules."
                    : "No foreground service on this platform. The countdown runs only while the app is open."}
                </small>
              </span>
              <span className={`em-tag ${caps.backgroundService ? "on" : "off"}`}>
                {caps.backgroundService ? "available" : "unavailable"}
              </span>
            </div>
          </div>
        </section>

        <section className="ll-em-section" aria-labelledby="numbers-title">
          <h2 id="numbers-title">Emergency services</h2>
          <div className="ll-em-rows">
            {generalNumber ? (
              <a
                className="ll-em-row"
                href={`tel:${generalNumber.replace(/[^\d+]/g, "")}`}
              >
                <Phone aria-hidden="true" />
                <span className="grow">
                  {numbers.country || "Choose your country"}
                  <small>Lifeline never dials a public emergency number automatically.</small>
                </span>
                <span className="em-value">{generalNumber}</span>
                <ChevronRight aria-hidden="true" className="chev size-4" />
              </a>
            ) : (
              <Link to="/contacts" className="ll-em-row">
                <Phone aria-hidden="true" />
                <span className="grow">
                  Choose your country
                  <small>
                    No emergency number is shown until a country is selected in Contacts.
                  </small>
                </span>
                <ChevronRight aria-hidden="true" className="chev size-4" />
              </Link>
            )}
            <Link to="/settings" className="ll-em-row">
              <Settings aria-hidden="true" />
              <span className="grow">
                Emergency settings
                <small>Countdown, alarm, escalation, consent and test mode.</small>
              </span>
              <ChevronRight aria-hidden="true" className="chev size-4" />
            </Link>
            <Link to="/assistant" className="ll-em-row">
              <ShieldAlert aria-hidden="true" />
              <span className="grow">
                First-aid guidance
                <small>Offline guides and the SOS actions while help is on the way.</small>
              </span>
              <ChevronRight aria-hidden="true" className="chev size-4" />
            </Link>
          </div>
        </section>

        <div className="ll-em-section">
          <label className="ll-em-row">
            <TriangleAlert aria-hidden="true" />
            <span className="grow">
              Test mode
              <small>Simulates the session and never places a call. Turn off for real use.</small>
            </span>
            <button
              type="button"
              className="ll-switch"
              role="switch"
              aria-checked={testMode}
              aria-label="Emergency test mode"
              onClick={() => set({ emergencyTestMode: !testMode })}
            />
          </label>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[#8f8f8f]">
          Lifeline cannot bypass Android force-stop, battery restrictions or a powered-off phone. A
          foreground service keeps the session visible only while the OS allows it. This build is not
          a substitute for calling your local emergency number.
        </p>
      </div>
    </main>
  );
}

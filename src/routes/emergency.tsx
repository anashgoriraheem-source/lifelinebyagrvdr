import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  BellRing,
  BookOpen,
  ChevronRight,
  MapPin,
  Phone,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Siren,
  TriangleAlert,
  Users,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from "lucide-react";
import { PressHoldSos } from "@/components/emergency/PressHoldSos";
import { useApp } from "@/hooks/useApp";
import { requestNotifications, usePermissions } from "@/hooks/usePermissions";
import { emergencyNumbers, set } from "@/lib/store";
import { callCandidates, sosReadiness } from "@/lib/emergencySession";
import { startTracking, stopTracking } from "@/lib/location";
import { startSiren, stopSiren } from "@/lib/siren";
import { getCapabilities, WEB_CAPABILITIES, type NativeCapabilities } from "@/lib/native";
import { STALE_FIX_MS, telHref } from "@/lib/sos";
import { OFFLINE_GUIDE_COUNT, searchOfflineContent } from "@/lib/offlineSearch";

export const Route = createFileRoute("/emergency")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Emergency · Lifeline" },
      {
        name: "description",
        content:
          "Call for help, press-and-hold SOS, first-aid guides, trusted contacts and emergency information.",
      },
    ],
  }),
  component: EmergencyHome,
});

/** Plain-language warning signs shown before the full guides. */
const WARNING_SIGNS = [
  "Not breathing, or only gasping",
  "Chest pain or pressure lasting more than a few minutes",
  "Face drooping, arm weakness or sudden trouble speaking",
  "Severe bleeding that does not stop with firm pressure",
  "Turning blue, choking, or struggling to breathe",
  "A seizure that lasts over 5 minutes or repeats",
];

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
  const [online, setOnline] = useState(true);
  const [query, setQuery] = useState("");
  const offlineResults = useMemo(() => searchOfflineContent(query), [query]);

  useEffect(() => {
    void getCapabilities().then(setCaps);
  }, []);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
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
  const primary = candidates[0] ?? null;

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
            If someone is in immediate danger, call your local emergency number first. Press and
            hold below to start a {countdownSeconds}-second countdown. The alarm sounds; if
            automatic calling is on and consented, Lifeline then starts calling your primary
            contact. Otherwise it shows a one-tap call button you must press.
          </p>
          {generalNumber ? (
            <a className="ll-em-call-now" href={telHref(generalNumber)}>
              <Phone aria-hidden="true" className="size-5" />
              Call {generalNumber} · {numbers.country || "emergency services"}
            </a>
          ) : (
            <Link to="/contacts" className="ll-em-call-now">
              <Phone aria-hidden="true" className="size-5" />
              Choose your country and emergency number
            </Link>
          )}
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

        {/* 1 · Get Emergency Help */}
        <section className="ll-em-section" id="help" aria-labelledby="help-title">
          <h2 id="help-title" className="ll-em-group-title">
            <Siren aria-hidden="true" className="size-5" /> Get emergency help
          </h2>
          <div className="ll-em-grid">
            <div className="ll-em-card">
              <span className="ll-em-card-head">
                <Phone aria-hidden="true" /> Call emergency services
              </span>
              {generalNumber ? (
                <>
                  <a className="em-value ll-em-link" href={telHref(generalNumber)}>
                    {generalNumber} · {numbers.country}
                  </a>
                  <p>
                    Opens the phone app. Lifeline never dials a public emergency number
                    automatically and cannot confirm that a call connected.
                  </p>
                </>
              ) : (
                <>
                  <span className="em-value">No country selected</span>
                  <p>Choose your country in Contacts to show your emergency number.</p>
                  <Link to="/contacts" className="ll-em-btn">
                    Choose country
                  </Link>
                </>
              )}
            </div>

            <div className="ll-em-card">
              <span className="ll-em-card-head">
                <MapPin aria-hidden="true" /> Share location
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
                  Map &amp; monitoring
                </Link>
              </div>
            </div>
          </div>
          <div className="ll-em-card ll-em-card--wide">
            <span className="ll-em-card-head">
              <ShieldAlert aria-hidden="true" /> What to tell the operator
            </span>
            <ol className="ll-em-steps">
              <li>Your exact location, nearby landmark and how to reach it.</li>
              <li>What happened and whether anyone is still in danger.</li>
              <li>How many people are hurt and their condition.</li>
              <li>Your phone number. Stay on the line and follow their instructions.</li>
            </ol>
            <p>
              Lifeline cannot confirm that responders, hospitals or contacts received a call or
              message. A phone call only opens your dialler; an automatic alert is marked sent only
              when the messaging or calling provider reports it.
            </p>
          </div>
        </section>

        {/* 2 · First Aid */}
        <section className="ll-em-section" id="first-aid" aria-labelledby="first-aid-title">
          <h2 id="first-aid-title" className="ll-em-group-title">
            <BookOpen aria-hidden="true" className="size-5" /> First aid
          </h2>
          <div className="ll-em-grid">
            <Link to="/assistant" className="ll-em-card">
              <span className="ll-em-card-head">
                <ShieldCheck aria-hidden="true" /> First-aid guidance
              </span>
              <span className="em-value">{OFFLINE_GUIDE_COUNT} adult lay-rescuer guides</span>
              <p>
                Guides with recognition signs, safe civilian steps and when to call for
                professional help. Draft English content, awaiting clinical review. The saved
                reference on the offline page works without a connection after its first load.
              </p>
            </Link>
            <a href="/offline.html" className="ll-em-card">
              <span className="ll-em-card-head">
                <WifiOff aria-hidden="true" /> Offline first-aid page
              </span>
              <span className="em-value">Saved public reference</span>
              <p>
                A cached page with first-aid and preparedness guides plus search. After it is
                saved once, it opens without a connection. It only shows local contacts saved on
                this device and is never uploaded.
              </p>
            </a>
          </div>
          <div className="ll-em-card ll-em-card--wide">
            <span className="ll-em-card-head">
              <TriangleAlert aria-hidden="true" /> Call for professional help now if you see
            </span>
            <ul className="ll-em-steps">
              {WARNING_SIGNS.map((sign) => (
                <li key={sign}>{sign}</li>
              ))}
            </ul>
            <p>
              Quick guides:{" "}
              {[
                ["cpr", "Not breathing / CPR"],
                ["choking", "Choking"],
                ["bleeding", "Severe bleeding"],
                ["stroke", "Stroke"],
                ["seizure", "Seizure"],
              ].map(([id, title], index) => (
                <span key={id}>
                  {index > 0 ? " · " : ""}
                  <a className="ll-em-link" href={`/assistant?guide=${id}`}>
                    {title}
                  </a>
                </span>
              ))}
            </p>
            <p>
              These guides support, not replace, the emergency operator&apos;s instructions and
              professional care. They are not a substitute for certified first-aid training.
            </p>
          </div>
        </section>

        {/* 3 · Emergency Contacts */}
        <section className="ll-em-section" id="contacts" aria-labelledby="contacts-title">
          <h2 id="contacts-title" className="ll-em-group-title">
            <Users aria-hidden="true" className="size-5" /> Emergency contacts
          </h2>
          <div className="ll-em-row">
            <Users aria-hidden="true" />
            <span className="grow">
              {candidates.length
                ? `${candidates.length} callable contact${candidates.length === 1 ? "" : "s"} saved on this device`
                : "No callable contact saved yet"}
              <small>
                {primary
                  ? `Primary: ${primary.name} · ${primary.phone}`
                  : "Add a trusted person with a valid phone number."}
              </small>
            </span>
            {primary && (
              <a className="ll-em-btn" href={telHref(primary.phone)}>
                <Phone aria-hidden="true" className="size-4" /> Call
              </a>
            )}
            <Link to="/contacts" className="ll-em-btn ll-em-btn--ghost">
              {contacts.length ? "Manage" : "Add"}
            </Link>
          </div>
          <p className="ll-em-fineprint">
            Priority order and the primary contact are chosen by you on the Contacts page. Contacts
            may be stored only on this device when you are not signed in.
          </p>
        </section>

        {/* 4 · Emergency Information */}
        <section className="ll-em-section" id="info" aria-labelledby="info-title">
          <h2 id="info-title" className="ll-em-group-title">
            <ShieldCheck aria-hidden="true" className="size-5" /> Emergency information
          </h2>
          <div className="ll-em-grid">
            <div className="ll-em-card">
              <span className="ll-em-card-head">
                <Phone aria-hidden="true" /> Emergency numbers · {numbers.country || "not selected"}
              </span>
              <ul className="ll-em-steps">
                <li>All emergencies: {numbers.general || "choose a country"}</li>
                <li>Police: {numbers.police}</li>
                <li>Ambulance: {numbers.ambulance}</li>
                <li>Fire: {numbers.fire}</li>
              </ul>
              <p>
                {numbers.smsVerified
                  ? numbers.smsNote
                  : `${numbers.smsNote} Calling is the reliable option.`}
              </p>
            </div>
            <div className="ll-em-card">
              <span className="ll-em-card-head">
                {online ? (
                  <Wifi aria-hidden="true" />
                ) : (
                  <WifiOff aria-hidden="true" />
                )}
                Connectivity &amp; offline status
                <span className={`em-tag ${online ? "on" : "off"}`}>
                  {online ? "Online" : "Offline"}
                </span>
              </span>
              <span className="em-value">
                {online
                  ? "Online-only features available"
                  : "Offline: saved page and local contacts only"}
              </span>
              <p>
                {online
                  ? "AI answers, account sync and automatic alerts need a connection. Calls need phone service."
                  : "You can open the saved offline page, read first-aid drafts and prepare local contacts. Cloud sync and automatic alerts cannot start until you reconnect."}
              </p>
              <div className="ll-em-actions">
                <a href="/offline.html" className="ll-em-btn">
                  Open offline page
                </a>
                <Link to="/preparedness" className="ll-em-btn ll-em-btn--ghost">
                  Preparedness
                </Link>
              </div>
            </div>
          </div>

          <div className="ll-em-card ll-em-card--wide">
            <span className="ll-em-card-head">
              <Activity aria-hidden="true" /> Medical awareness
            </span>
            <p>
              Lifeline offers education and first-aid awareness only. It cannot diagnose, prescribe
              or guarantee that help will arrive. Medication guidance is disabled unless explicitly
              configured and clinically reviewed. Learning content is marked awaiting clinical
              review and stored instructions are English drafts.
            </p>
            <p>
              Location status: {locationLabel}. Permissions: location {permissions.location},
              notifications {permissions.notifications}.{" "}
              <Link to="/monitor" className="ll-em-link">
                Open location &amp; monitoring
              </Link>
            </p>
          </div>

          <div className="ll-em-card ll-em-card--wide">
            <label className="ll-em-card-head" htmlFor="offline-search">
              <Search aria-hidden="true" className="size-4" /> Offline guide search
            </label>
            <input
              id="offline-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search first aid or preparedness (e.g. bleeding, heat)"
              className="ll-em-search"
            />
            {!offlineResults.blank && (
              <div role="status" className="mt-2 text-sm">
                {offlineResults.guides.length + offlineResults.preparedness.length === 0 ? (
                  <p>No guide matched. Try a simpler word, or open the emergency number above.</p>
                ) : (
                  <ul className="ll-em-steps">
                    {offlineResults.guides.map((guide) => (
                      <li key={guide.id}>
                        <a className="ll-em-link" href={`/assistant?guide=${guide.id}`}>
                          {guide.title}
                        </a>{" "}
                        — {guide.intro}
                      </li>
                    ))}
                    {offlineResults.preparedness.map((topic) => (
                      <li key={topic.id}>
                        <Link className="ll-em-link" to="/preparedness">
                          {topic.title}
                        </Link>{" "}
                        — {topic.summary}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            <p>
              Searches the public bundle on this device. The same guides are inside the saved
              offline page for use without a connection.
            </p>
          </div>
        </section>

        <div className="ll-em-grid">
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
                {alarmSound ? (
                  <Volume2 aria-hidden="true" className="size-4" />
                ) : (
                  <VolumeX aria-hidden="true" className="size-4" />
                )}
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

        <section className="ll-em-section" aria-labelledby="links-title">
          <h2 id="links-title">More</h2>
          <div className="ll-em-rows">
            <Link to="/settings" className="ll-em-row">
              <Settings aria-hidden="true" />
              <span className="grow">
                Emergency settings
                <small>Countdown, alarm, escalation, consent and test mode.</small>
              </span>
              <ChevronRight aria-hidden="true" className="chev size-4" />
            </Link>
            <Link to="/preparedness" className="ll-em-row">
              <BookOpen aria-hidden="true" />
              <span className="grow">
                Preparedness guidance
                <small>Household plan, supplies, documents and communication.</small>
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

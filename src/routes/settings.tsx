import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  MapPin,
  Phone,
  ShieldCheck,
  TriangleAlert,
  Users,
} from "lucide-react";
import { useApp } from "@/hooks/useApp";
import { requestNotifications, usePermissions } from "@/hooks/usePermissions";
import { set, startSos } from "@/lib/store";
import { clampCountdown } from "@/lib/emergencySession";
import {
  getCapabilities,
  requestNativePermissions,
  WEB_CAPABILITIES,
  type NativeCapabilities,
} from "@/lib/native";

export const Route = createFileRoute("/settings")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Emergency settings · Lifeline" },
      {
        name: "description",
        content:
          "Configure the SOS countdown, alarm, automatic calling consent, escalation and test mode.",
      },
    ],
  }),
  component: EmergencySettings,
});

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className="ll-switch"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
    />
  );
}

function EmergencySettings() {
  const contacts = useApp((s) => s.contacts);
  const primaryContactId = useApp((s) => s.primaryContactId);
  const countdownSeconds = useApp((s) => s.countdownSeconds);
  const alarmSound = useApp((s) => s.alarmSound);
  const alarmVibration = useApp((s) => s.alarmVibration);
  const autoCallConsent = useApp((s) => s.autoCallConsent);
  const autoCallEnabled = useApp((s) => s.autoCallEnabled);
  const escalationSeconds = useApp((s) => s.escalationSeconds);
  const testMode = useApp((s) => s.emergencyTestMode);
  const shareLocation = useApp((s) => s.shareLocation);
  const permissions = usePermissions();
  const [caps, setCaps] = useState<NativeCapabilities>(WEB_CAPABILITIES);
  const [permissionNote, setPermissionNote] = useState<string | null>(null);

  useEffect(() => {
    void getCapabilities().then(setCaps);
  }, []);

  const callable = contacts.filter((c) => c.call);
  const primary = callable.find((c) => c.id === primaryContactId) ?? callable[0] ?? null;

  return (
    <main id="main-content" tabIndex={-1} className="ll-em">
      <div className="ll-em-shell ll-em-main">
        <Link to="/emergency" className="ll-em-btn ll-em-btn--ghost">
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to emergency
        </Link>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight">Emergency settings</h1>
        <p className="mt-1 text-sm leading-relaxed text-[#b4b4b4]">
          These settings control the on-device SOS workflow. Nothing here places a call until you
          press SOS and the countdown finishes.
        </p>

        <section className="ll-set-group" aria-labelledby="countdown-heading">
          <h2 id="countdown-heading">Countdown</h2>
          <div className="ll-set-row">
            <span className="grow">
              Countdown length
              <small>
                The alarm sounds for this long before the call. Default 15 seconds. Shortening it
                leaves less time to cancel an accidental press.
              </small>
            </span>
            <select
              className="ll-set-select"
              value={countdownSeconds}
              aria-label="SOS countdown seconds"
              onChange={(e) => set({ countdownSeconds: clampCountdown(Number(e.target.value)) })}
            >
              {[5, 10, 15, 20, 30, 45, 60].map((s) => (
                <option key={s} value={s}>
                  {s} s
                </option>
              ))}
            </select>
          </div>
          <div className="ll-set-row">
            <span className="grow">
              Alarm sound
              <small>A two-tone siren during the countdown. It can be silenced without cancelling.</small>
            </span>
            <Switch
              checked={alarmSound}
              label="Alarm sound"
              onChange={() => set({ alarmSound: !alarmSound })}
            />
          </div>
          <div className="ll-set-row">
            <span className="grow">
              Vibration
              <small>Where the device supports the Vibration API or native vibration.</small>
            </span>
            <Switch
              checked={alarmVibration}
              label="Alarm vibration"
              onChange={() => set({ alarmVibration: !alarmVibration })}
            />
          </div>
        </section>

        <section className="ll-set-group" aria-labelledby="calling-heading">
          <h2 id="calling-heading">Automatic calling</h2>
          <div className="ll-set-row">
            <span className="grow">
              Primary contact
              <small>
                {primary
                  ? `${primary.name} · ${primary.phone}`
                  : "No contact with calling enabled. Add one in Contacts."}
              </small>
            </span>
            <Link to="/contacts" className="ll-em-btn">
              <Users aria-hidden="true" className="size-4" /> Manage
            </Link>
          </div>
          {callable.length > 1 && (
            <div className="ll-set-row">
              <span className="grow">
                Call first
                <small>The first number the countdown dials.</small>
              </span>
              <select
                className="ll-set-select"
                value={primaryContactId ?? callable[0]?.id ?? ""}
                aria-label="Primary emergency contact"
                onChange={(e) => set({ primaryContactId: e.target.value })}
              >
                {callable.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <label className="ll-set-row" htmlFor="auto-call-consent">
            <input
              id="auto-call-consent"
              type="checkbox"
              checked={autoCallConsent}
              onChange={(e) =>
                set({
                  autoCallConsent: e.target.checked,
                  ...(e.target.checked ? {} : { autoCallEnabled: false }),
                })
              }
              className="size-5 shrink-0"
            />
            <span className="grow">
              I consent to Lifeline starting a phone call to my primary contact when the countdown
              finishes.
              <small>
                This is explicit consent for an automatic call. You can withdraw it at any time by
                turning this off.
              </small>
            </span>
          </label>
          <div className="ll-set-row">
            <span className="grow">
              Enable automatic calling
              <small>
                {caps.native
                  ? caps.directCall
                    ? "Android native calling is available."
                    : "Android found. CALL_PHONE still needs to be granted."
                  : "This browser cannot dial silently; the countdown will end on a large call button."}
              </small>
            </span>
            <Switch
              checked={autoCallEnabled}
              label="Enable automatic calling"
              onChange={() => {
                if (!autoCallConsent) {
                  setPermissionNote("Give explicit consent first.");
                  return;
                }
                set({ autoCallEnabled: !autoCallEnabled });
              }}
            />
          </div>
          <div className="ll-set-row">
            <span className="grow">
              Escalation delay
              <small>
                Only used when the native layer can confirm a call ended. Browsers cannot, so no
                automatic escalation runs there.
              </small>
            </span>
            <select
              className="ll-set-select"
              value={escalationSeconds}
              aria-label="Escalation delay"
              onChange={(e) => set({ escalationSeconds: Number(e.target.value) })}
            >
              {[15, 30, 45, 60, 90].map((s) => (
                <option key={s} value={s}>
                  {s} s
                </option>
              ))}
            </select>
          </div>
          {!caps.directCall && (
            <p className="ll-set-note">
              <TriangleAlert aria-hidden="true" className="me-1 inline size-3.5" />
              Honest limitation: a web page cannot place a call without a tap. On Android the
              packaged app uses ACTION_CALL with the CALL_PHONE runtime permission.
            </p>
          )}
          {caps.native && (
            <button
              type="button"
              className="ll-em-btn mt-3"
              onClick={async () => {
                const result = await requestNativePermissions();
                setPermissionNote(
                  result.reason ??
                    `Call permission: ${result.call ? "granted" : "not granted"} · Notifications: ${result.notifications ? "granted" : "not granted"}`,
                );
                setCaps(await getCapabilities());
              }}
            >
              <Phone aria-hidden="true" className="size-4" /> Request phone permission
            </button>
          )}
        </section>

        <section className="ll-set-group" aria-labelledby="permissions-heading">
          <h2 id="permissions-heading">Permissions</h2>
          <div className="ll-set-row">
            <MapPin aria-hidden="true" className="size-5 text-[#ff6b6b]" />
            <span className="grow">
              Share location with contacts
              <small>
                {permissions.location === "granted"
                  ? "Location permission granted."
                  : "Location permission is not granted."}{" "}
                A fix is attached only when one exists; Lifeline never invents a position.
              </small>
            </span>
            <Switch
              checked={shareLocation}
              label="Share location with contacts"
              onChange={() => set({ shareLocation: !shareLocation })}
            />
          </div>
          <div className="ll-set-row">
            <BellRing aria-hidden="true" className="size-5 text-[#ff6b6b]" />
            <span className="grow">
              Notifications
              <small>Status: {permissions.notifications}. Required for the Android session notice.</small>
            </span>
            {permissions.notifications === "granted" ? (
              <CheckCircle2 aria-hidden="true" className="size-5 text-[#4be08a]" />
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
          {permissionNote && (
            <p className="ll-set-note" role="status">
              {permissionNote}
            </p>
          )}
        </section>

        <section className="ll-set-group" aria-labelledby="test-heading">
          <h2 id="test-heading">Test mode</h2>
          <div className="ll-set-row">
            <span className="grow">
              Simulate the emergency workflow
              <small>
                Test sessions never place a call or message a contact. They are labelled in the
                activity log and on the session screen.
              </small>
            </span>
            <Switch
              checked={testMode}
              label="Emergency test mode"
              onChange={() => set({ emergencyTestMode: !testMode })}
            />
          </div>
          <button
            type="button"
            className="ll-em-btn ll-em-btn--danger mt-2"
            onClick={() => {
              set({ emergencyTestMode: true });
              startSos({ testMode: true, countdownSeconds: 5 });
            }}
          >
            <ShieldCheck aria-hidden="true" className="size-4" /> Run a 5-second test SOS
          </button>
          <p className="ll-set-note">
            The test uses your saved contacts only as display data. No call, SMS or provider request
            is made by the SOS screen.
          </p>
        </section>

        <p className="mt-4 text-xs leading-relaxed text-[#8f8f8f]">
          Android limits: a foreground service can keep the countdown and notification alive while
          the app is backgrounded or the screen is locked. A force-stopped app, a rebooted device or
          aggressive manufacturer battery policy can stop it; Lifeline cannot bypass those limits and
          does not claim to.
        </p>
      </div>
    </main>
  );
}

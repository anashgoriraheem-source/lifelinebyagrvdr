import { useState } from "react";
import { Bell, BellOff, Send } from "lucide-react";
import type { NotificationPreferences } from "@/lib/academy2";
import { defaultNotificationPreferences } from "@/lib/academy2";
import {
  NOTIFICATION_DELIVERY_NOTE,
  notificationPermission,
  requestNotificationPermission,
  reminderTimeLabel,
  type DeliveryResult,
} from "@/lib/academyNotifications";
import { LifeySay } from "./Lifey";
import { MedicalArt } from "./MedicalArt";
import { Chip, Section, label, type Lang } from "./ui";

interface Props {
  lang: Lang;
  prefs: NotificationPreferences;
  onSave: (prefs: NotificationPreferences) => void;
  onTest: (prefs: NotificationPreferences) => Promise<DeliveryResult>;
}

export function RemindersView({ lang, prefs, onSave, onTest }: Props) {
  const [draft, setDraft] = useState<NotificationPreferences>(prefs);
  const [permission, setPermission] = useState(() => notificationPermission());
  const [message, setMessage] = useState("");

  const patch = (value: Partial<NotificationPreferences>) => setDraft((current) => ({ ...current, ...value }));

  const ask = async () => {
    const result = await requestNotificationPermission();
    setPermission(result);
  };

  const test = async () => {
    const result = await onTest(draft);
    setMessage(
      result === "service-worker" || result === "notification" ? label(lang, "testSent") : label(lang, "testFailed"),
    );
  };

  return (
    <div className="ac2-reminders">
      <header className="ac2-page-head la-page-head-rich">
        <div>
          <h1>{label(lang, "reminders")}</h1>
          <p className="ac2-hint">{label(lang, "notificationsHonest")}</p>
        </div>
        <div className="la-page-head-art" aria-hidden="true">
          <MedicalArt topic="vitals" />
        </div>
      </header>

      <div className="la-page-guide">
        <LifeySay lang={lang} mood="encouraging" size={104} text={label(lang, "lifeyEncourage")} />
      </div>

      <Section title={label(lang, "enableReminders")}>
        <div className="ac2-reminder-permission">
          <Chip
            tone={
              permission === "granted" ? "green" : permission === "denied" ? "red" : permission === "unsupported" ? "neutral" : "amber"
            }
          >
            {label(lang, "permission")}:{" "}
            {permission === "granted"
              ? label(lang, "permissionGranted")
              : permission === "denied"
                ? label(lang, "permissionDenied")
                : permission === "unsupported"
                  ? label(lang, "permissionUnsupported")
                  : label(lang, "permissionPrompt")}
          </Chip>
          {permission !== "granted" && permission !== "unsupported" && (
            <button type="button" className="ac2-btn" onClick={ask}>
              <Bell aria-hidden="true" className="size-4" /> {label(lang, "requestPermission")}
            </button>
          )}
        </div>

        <label className="ac2-toggle">
          <input
            type="checkbox"
            checked={draft.enabled}
            onChange={(event) => patch({ enabled: event.target.checked })}
          />
          <span>{draft.enabled ? label(lang, "enableReminders") : label(lang, "permissionDenied")}</span>
          {draft.enabled ? <Bell aria-hidden="true" className="size-4" /> : <BellOff aria-hidden="true" className="size-4" />}
        </label>

        <div className="ac2-field-row">
          <label className="ac2-field">
            <span>{label(lang, "reminderTime")}</span>
            <input type="time" value={draft.time} onChange={(event) => patch({ time: event.target.value })} />
          </label>
          <label className="ac2-field">
            <span>{label(lang, "reminderLanguage")}</span>
            <select
              value={draft.language}
              onChange={(event) => patch({ language: event.target.value === "hi" ? "hi" : "en" })}
            >
              <option value="en">{label(lang, "english")}</option>
              <option value="hi">{label(lang, "hindi")}</option>
            </select>
          </label>
          <label className="ac2-field">
            <span>{label(lang, "timezone")}</span>
            <input
              type="text"
              value={draft.timezone}
              onChange={(event) => patch({ timezone: event.target.value })}
            />
          </label>
        </div>

        <fieldset className="ac2-checks">
          <legend>{label(lang, "reminderKinds")}</legend>
          {(
            [
              ["daily", "dailyReminder"],
              ["streak", "streakReminder"],
              ["weekly", "weeklyReminder"],
              ["milestones", "milestoneReminder"],
              ["newContent", "newContentReminder"],
            ] as const
          ).map(([field, key]) => (
            <label key={field}>
              <input
                type="checkbox"
                checked={draft[field]}
                onChange={(event) => patch({ [field]: event.target.checked } as Partial<NotificationPreferences>)}
              />
              <span>{label(lang, key)}</span>
            </label>
          ))}
        </fieldset>

        <p className="ac2-hint">
          {label(lang, "reminderTime")}: {reminderTimeLabel(draft, new Date())}
        </p>

        <div className="ac2-lesson-foot">
          <button
            type="button"
            className="ac2-btn ac2-btn-primary"
            onClick={() => {
              onSave(draft);
              setMessage(label(lang, "reminderSaved"));
            }}
          >
            {label(lang, "saveReminders")}
          </button>
          <button type="button" className="ac2-btn" onClick={test}>
            <Send aria-hidden="true" className="size-4" /> {label(lang, "sendTestReminder")}
          </button>
          <button
            type="button"
            className="ac2-btn"
            onClick={() => {
              setDraft(defaultNotificationPreferences());
              setMessage("");
            }}
          >
            {lang === "hi" ? "रीसेट" : "Reset"}
          </button>
        </div>

        {message && (
          <p className="ac2-banner" role="status">
            {message}
          </p>
        )}

        <p className="ac2-hint">{NOTIFICATION_DELIVERY_NOTE[lang]}</p>
      </Section>
    </div>
  );
}

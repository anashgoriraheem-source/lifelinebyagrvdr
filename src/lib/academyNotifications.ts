import { ACADEMY_CONTENT_VERSION } from "@/data/academy/v2";
import {
  addDaysKey,
  isoWeekKey,
  liveStreak,
  localDateKey,
  type Academy2Profile,
  type NotificationPreferences,
} from "./academy2";

/**
 * Real browser notifications for the academy.
 *
 * The scheduler runs while the tab is open and uses the service worker's
 * `showNotification()` (falling back to `new Notification`). There is no push
 * subscription: this build has no VAPID key pair or push server, so closed-app
 * delivery is not implemented and the copy says so. A denied permission is a
 * stated state, never a simulated success.
 */

export type NotificationKind = "daily" | "streak" | "weekly" | "milestone" | "new-content";

export interface AcademyNotification {
  key: string;
  kind: NotificationKind;
  title: string;
  body: string;
  tag: string;
  date: string;
}

export type DeliveryResult = "service-worker" | "notification" | "unsupported" | "denied" | "failed";

export const NOTIFICATION_DELIVERY_NOTE = {
  en: "Reminders come from this browser while Lifeline Academy is open. Closed-app delivery needs a push server and VAPID keys, which this build does not have. Nothing here claims more than that.",
  hi: "अनुस्मारक इस ब्राउज़र से तब आते हैं जब लाइफलाइन अकादमी खुली हो। ऐप बंद होने पर सूचना के लिए पुश सर्वर और VAPID कुंजियाँ चाहिए, जो इस बिल्ड में नहीं हैं। यहाँ इससे अधिक कोई दावा नहीं है।",
};

export function minutesOfDay(value: string): number {
  const [hours, minutes] = value.split(":").map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return 20 * 60;
  return Math.max(0, Math.min(23, hours)) * 60 + Math.max(0, Math.min(59, minutes));
}

export function localMinutes(now: Date, timeZone?: string): number {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(now);
    const hour = Number(parts.find((part) => part.type === "hour")?.value);
    const minute = Number(parts.find((part) => part.type === "minute")?.value);
    if (Number.isFinite(hour) && Number.isFinite(minute)) return hour * 60 + minute;
  } catch {
    /* fall through */
  }
  return now.getHours() * 60 + now.getMinutes();
}

function localWeekday(now: Date, timeZone?: string): number {
  try {
    const name = new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "short" }).format(now);
    return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(name);
  } catch {
    return now.getDay();
  }
}

function sent(prefs: NotificationPreferences, key: string): boolean {
  return Boolean(prefs.sent[key]);
}

function streakMilestones(profile: Academy2Profile, now: Date, timeZone: string): number[] {
  const streak = liveStreak(profile, now, timeZone);
  return [3, 7, 14, 30, 50, 100, 365].filter((day) => streak === day);
}

/** The single notification that should fire now, if any. */
export function dueNotification(
  profile: Academy2Profile,
  now: Date = new Date(),
  permission: "granted" | "denied" | "prompt" | "unsupported" = "granted",
): AcademyNotification | null {
  const prefs = profile.notifications;
  if (!prefs.enabled || permission !== "granted") return null;
  const tz = prefs.timezone || "UTC";
  const date = localDateKey(now, tz);
  const nowMinutes = localMinutes(now, tz);
  if (nowMinutes < minutesOfDay(prefs.time)) return null;
  const lang = prefs.language;
  const day = profile.streak.history[date];

  if (prefs.milestones) {
    for (const milestone of streakMilestones(profile, now, tz)) {
      const key = `milestone:${milestone}`;
      if (sent(prefs, key)) continue;
      return {
        key,
        kind: "milestone",
        date,
        tag: `academy-milestone-${milestone}`,
        title:
          lang === "hi"
            ? `${milestone} दिन की लय पूरी!`
            : `${milestone}-day learning streak!`,
        body:
          lang === "hi"
            ? "आपने लगातार सीखकर यह उपलब्धि बनाई। आज का एक छोटा पाठ इसे जारी रखेगा।"
            : "You built this by learning on consecutive days. One short lesson keeps it going.",
      };
    }
  }

  if (prefs.weekly && localWeekday(now, tz) === 0) {
    const week = isoWeekKey(now, tz);
    const key = `weekly:${week}`;
    if (!sent(prefs, key)) {
      const xp = profile.streak.history[date]?.xp ?? 0;
      return {
        key,
        kind: "weekly",
        date,
        tag: `academy-weekly-${week}`,
        title: lang === "hi" ? "इस सप्ताह की सीख" : "Your learning week",
        body:
          lang === "hi"
            ? `इस सप्ताह ${profile.streak.current} दिन की लय और आज ${xp} XP। अगला पाठ आपका इंतज़ार कर रहा है।`
            : `${profile.streak.current}-day streak and ${xp} XP today. Your next lesson is waiting.`,
      };
    }
  }

  if (prefs.daily && !sent(prefs, `daily:${date}`)) {
    const goalLeft = Math.max(0, profile.dailyGoal - (day?.xp ?? 0));
    return {
      key: `daily:${date}`,
      kind: prefs.streak && profile.streak.current > 0 ? "streak" : "daily",
      date,
      tag: `academy-daily-${date}`,
      title:
        lang === "hi"
          ? profile.streak.current > 0
            ? "आपकी सीखने की लय जारी रखें"
            : "आपकी चिकित्सा-साक्षरता यात्रा इंतज़ार कर रही है"
          : profile.streak.current > 0
            ? "Keep your learning streak going"
            : "Your medical-literacy journey is waiting",
      body:
        lang === "hi"
          ? goalLeft > 0
            ? `आज का लक्ष्य पूरा करने के लिए ${goalLeft} XP बाकी हैं। एक छोटा पाठ काफी है।`
            : "आज का लक्ष्य पूरा हो गया। चाहें तो दोहराव करें।"
          : goalLeft > 0
            ? `${goalLeft} XP left for today's goal. One short lesson is enough.`
            : "Today's goal is complete. A short revision is optional.",
    };
  }

  if (prefs.newContent && profile.contentVersionSeen !== ACADEMY_CONTENT_VERSION) {
    return {
      key: `content:${ACADEMY_CONTENT_VERSION}`,
      kind: "new-content",
      date,
      tag: `academy-content-${ACADEMY_CONTENT_VERSION}`,
      title: lang === "hi" ? "नई सीख उपलब्ध है" : "New knowledge awaits",
      body:
        lang === "hi"
          ? "अकादमी में नई सामग्री जुड़ी है। अपना अगला पाठ देखें।"
          : "New material has been added to the academy. Open your next lesson.",
    };
  }

  return null;
}

export function markNotificationSent(
  profile: Academy2Profile,
  notification: AcademyNotification,
): Academy2Profile {
  return {
    ...profile,
    contentVersionSeen:
      notification.kind === "new-content" ? ACADEMY_CONTENT_VERSION : profile.contentVersionSeen,
    notifications: {
      ...profile.notifications,
      sent: { ...profile.notifications.sent, [notification.key]: notification.date },
    },
  };
}

export async function requestNotificationPermission(): Promise<"granted" | "denied" | "prompt" | "unsupported"> {
  if (typeof Notification === "undefined") return "unsupported";
  try {
    const result = await Notification.requestPermission();
    return result === "granted" || result === "denied" ? result : "prompt";
  } catch {
    return "denied";
  }
}

export function notificationPermission(): "granted" | "denied" | "prompt" | "unsupported" {
  if (typeof Notification === "undefined") return "unsupported";
  return Notification.permission === "granted"
    ? "granted"
    : Notification.permission === "denied"
      ? "denied"
      : "prompt";
}

/** Send through the service worker when it is available, otherwise the page. */
export async function deliverNotification(notification: AcademyNotification): Promise<DeliveryResult> {
  const permission = notificationPermission();
  if (permission === "unsupported") return "unsupported";
  if (permission !== "granted") return "denied";
  const options: NotificationOptions = {
    body: notification.body,
    tag: notification.tag,
    icon: "/brand/lifeline-mark.png",
    badge: "/favicon.svg",
    data: { url: "/academy?view=dashboard" },
  };
  try {
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      const registration = await navigator.serviceWorker.getRegistration("/");
      if (registration) {
        await registration.showNotification(notification.title, options);
        return "service-worker";
      }
    }
    if (typeof Notification !== "undefined") {
      new Notification(notification.title, options);
      return "notification";
    }
    return "unsupported";
  } catch {
    return "failed";
  }
}

export function reminderTimeLabel(prefs: NotificationPreferences, now: Date): string {
  const tz = prefs.timezone || "UTC";
  const today = localDateKey(now, tz);
  const tomorrow = addDaysKey(today, 1);
  const nowMinutes = localMinutes(now, tz);
  const target = minutesOfDay(prefs.time);
  return nowMinutes < target ? `${prefs.time} (${today})` : `${prefs.time} (${tomorrow})`;
}

import { Store } from "@tanstack/react-store";
import { EMERGENCY_BY_COUNTRY } from "./fixtures";
import { persistedSettingsSchema } from "./settings";
import type { RecordedPlace } from "./places";
import type { AlertRecordState } from "./alertPlan";
import {
  newSosSession,
  sessionLogLine,
  type SosCallAttempt,
  type SosSessionState,
} from "./emergencySession";
import type { LocaleCode } from "@/i18n/locales";
import type { DispatchView } from "./dispatch.functions";
import type {
  AlarmReason,
  AlarmState,
  Profile,
  Contact,
  LocationFix,
  LocationStatus,
  LogEntry,
} from "./types";

export interface AppState {
  storageIssue: "none" | "blocked" | "invalid";
  demoMode: boolean;
  contacts: Contact[];
  countryCode: string;
  countdownSeconds: number;
  alarm: AlarmState;
  log: LogEntry[];
  location: { status: LocationStatus; fix: LocationFix | null; error: string | null };
  /** Places recorded in this tab, newest first. In memory only — see `places.ts`. */
  places: RecordedPlace[];
  assistantOpen: boolean;
  profile: Profile;
  userId: string | null;
  userEmail: string | null;
  /** True only when the auth provider reports the email as confirmed. */
  userEmailVerified: boolean;
  accountStatus: "signed-out" | "loading" | "ready" | "error";
  assistantLanguage: "en" | "hi" | "pa" | "ur";
  /** Interface language. Persisted locally when signed out and saved to the account when signed in. */
  language: LocaleCode;
  /** True once the first-run language step has been confirmed. */
  languageChosen: boolean;
  /** Explicit consent to contact the saved emergency contacts after a deliberate SOS. */
  dispatchConsent: boolean;
  /** Whether consented location may be shared in automatic contact messages. */
  shareLocation: boolean;
  /** Active live-location incident in the cloud, if signed in. */
  incident: { id: string; token: string } | null;
  /** Whether the current alarm was written to the account's test-mode alert history. */
  alertRecord: AlertRecordState;
  /** Server-side dispatch record for the current alarm, if one was created. */
  dispatch: DispatchView | null;
  dispatchState: "idle" | "countdown" | "sending" | "ready" | "error" | "signed-out";
  /** Active SOS workflow. Null when no SOS session is open. */
  sos: SosSessionState | null;
  /** The trusted person the countdown calls first. */
  primaryContactId: string | null;
  /** Emergency alarm preferences. Sound and vibration are independent. */
  alarmSound: boolean;
  alarmVibration: boolean;
  /** Explicit consent to let Lifeline start a call without another tap. */
  autoCallConsent: boolean;
  /** The person switched automatic calling on. Requires consent. */
  autoCallEnabled: boolean;
  /** Seconds between call attempts when the native call-state API allows it. */
  escalationSeconds: number;
  /** Emergency test mode: no real call leaves the device. */
  emergencyTestMode: boolean;
}

const SETTINGS_KEY = "lifeline:settings:v1";

const initial: AppState = {
  storageIssue: "none",
  demoMode: false,
  contacts: [],
  countryCode: "IN",
  countdownSeconds: 15,
  alarm: { phase: "idle", reason: null, startedAt: null, demo: false },
  log: [],
  location: { status: "idle", fix: null, error: null },
  places: [],
  assistantOpen: false,
  profile: { name: "", age: null, bloodType: "", conditions: [], allergies: [], medications: [] },
  userId: null,
  userEmail: null,
  userEmailVerified: false,
  accountStatus: "signed-out",
  assistantLanguage: "en",
  language: "en",
  languageChosen: false,
  dispatchConsent: false,
  shareLocation: false,
  incident: null,
  alertRecord: "idle",
  dispatch: null,
  dispatchState: "idle",
  sos: null,
  primaryContactId: null,
  alarmSound: true,
  alarmVibration: true,
  autoCallConsent: false,
  autoCallEnabled: false,
  escalationSeconds: 30,
  emergencyTestMode: false,
};

export const appStore = new Store<AppState>(initial);

export const set = (patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) =>
  appStore.setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) }));

export const emergencyNumbers = (s: AppState) =>
  EMERGENCY_BY_COUNTRY[s.countryCode] ?? {
    country: "Unknown — select your country in Contacts",
    general: "",
    police: "",
    ambulance: "",
    fire: "",
    smsVerified: false,
    smsNumber: "",
    smsNote: "Emergency numbers are not configured for this location.",
  };

let logSeq = 0;
export function addLog(kind: LogEntry["kind"], text: string) {
  set((s) => ({
    log: [{ id: `e${Date.now()}-${logSeq++}`, at: Date.now(), kind, text }, ...s.log].slice(0, 50),
  }));
}

/** Start the alarm countdown. De-duplicates: an active alarm is never restarted. */
export function raiseAlarm(reason: AlarmReason, opts: { demo: boolean; immediate?: boolean }) {
  const s = appStore.state;
  if (s.alarm.phase !== "idle") return;
  const immediate = opts.immediate || s.countdownSeconds === 0;
  set({
    alarm: {
      phase: immediate ? "active" : "countdown",
      reason,
      startedAt: Date.now(),
      demo: opts.demo,
    },
    // Never cover the "I'm OK" button during the countdown.
    assistantOpen: immediate,
  });
  addLog(
    reason.type === "sos" ? "sos" : "alarm",
    `${reason.label} · ${reason.reading}${opts.demo ? " (demo)" : ""}`,
  );
}

/** Opens the action screen where the user chooses calls and messages. Nothing is sent automatically. */
export function openAlarmActions() {
  set((s) => ({ alarm: { ...s.alarm, phase: "active" }, assistantOpen: true }));
}

export function cancelAlarm(note: string) {
  const s = appStore.state;
  if (s.alarm.phase === "idle") return;
  const secs = s.alarm.startedAt ? Math.round((Date.now() - s.alarm.startedAt) / 1000) : 0;
  addLog("cancel", `${s.alarm.reason?.label ?? "Alarm"} · ${note} after ${secs} s`);
  set({
    alarm: { phase: "idle", reason: null, startedAt: null, demo: false },
    dispatch: null,
    dispatchState: "idle",
  });
}

/* ---- SOS session (press-and-hold → deadline countdown → call) ---- */

/**
 * Start the SOS workflow. The countdown is stored as an absolute deadline, so a
 * backgrounded tab, a screen change or a slow interval cannot make it drift.
 * A session already counting down is never restarted by a second press.
 */
export function startSos(opts: { testMode?: boolean; countdownSeconds?: number } = {}) {
  const s = appStore.state;
  if (s.sos && (s.sos.phase === "countdown" || s.sos.phase === "calling")) return s.sos;
  const testMode = opts.testMode ?? s.emergencyTestMode;
  const fix = s.location.fix;
  const session = newSosSession({
    now: Date.now(),
    countdownSeconds: opts.countdownSeconds ?? s.countdownSeconds,
    testMode,
    location: fix ? { lat: fix.lat, lng: fix.lng, accuracy: fix.accuracy, at: fix.at } : null,
  });
  // The consent-based automatic alert pipeline (SMS/voice where configured)
  // still runs alongside the on-device call workflow.
  raiseAlarm(
    {
      type: "sos",
      label: testMode ? "SOS test" : "SOS pressed",
      reading: testMode ? "Test mode — no call placed" : "Emergency call workflow started",
    },
    { demo: testMode, immediate: true },
  );
  set({ sos: session, assistantOpen: false });
  addLog("sos", testMode ? "SOS test session started" : "SOS session started");
  return session;
}

export function updateSos(
  patch: Partial<SosSessionState> | ((s: SosSessionState) => Partial<SosSessionState>),
) {
  set((state) => {
    if (!state.sos) return {};
    return { sos: { ...state.sos, ...(typeof patch === "function" ? patch(state.sos) : patch) } };
  });
}

export function setSosMuted(muted: boolean) {
  updateSos({ muted });
}

export function addSosAttempt(attempt: SosCallAttempt) {
  updateSos((s) => ({ attempts: [...s.attempts, attempt], activeContactId: attempt.contactId }));
}

export function updateLastSosAttempt(patch: Partial<SosCallAttempt>) {
  updateSos((s) => {
    if (!s.attempts.length) return {};
    const attempts = [...s.attempts];
    attempts[attempts.length - 1] = { ...attempts[attempts.length - 1], ...patch };
    return { attempts };
  });
}

/** End the call phase without hiding the summary. */
export function completeSos() {
  const s = appStore.state;
  if (!s.sos) return;
  updateSos({ phase: "completed" });
  addLog("sos", sessionLogLine({ ...s.sos, phase: "completed" }));
  // The SOS screen replaces the generic alarm screen. Closing it must not leave
  // an alarm open behind it.
  if (s.alarm.phase !== "idle") cancelAlarm("SOS session ended");
}

/** Cancel during the countdown or stop an in-progress session. */
export function cancelSos(note: string) {
  const s = appStore.state;
  if (!s.sos) return;
  updateSos({ phase: "cancelled", error: null });
  addLog("cancel", `SOS cancelled · ${note}`);
  if (s.alarm.phase !== "idle") cancelAlarm(note);
}

/** Remove the finished screen. The activity log keeps the summary. */
export function closeSos() {
  set({ sos: null });
}

/* ---- settings persistence (device-local until accounts land, see PLAN.md) ---- */

type Persisted = Pick<
  AppState,
  | "contacts"
  | "countryCode"
  | "countdownSeconds"
  | "demoMode"
  | "profile"
  | "assistantLanguage"
  | "language"
  | "languageChosen"
  | "dispatchConsent"
  | "shareLocation"
  | "primaryContactId"
  | "alarmSound"
  | "alarmVibration"
  | "autoCallConsent"
  | "autoCallEnabled"
  | "escalationSeconds"
  | "emergencyTestMode"
>;

let unsubscribeSettings: { unsubscribe: () => void } | null = null;

/**
 * The contacts and profile saved on this device, as last written before the
 * visitor signed in. Used to restore what the person can see when they sign
 * out, and to offer an explicit import — never uploaded on its own.
 */
export function deviceLocalSafetySnapshot(): {
  contacts: AppState["contacts"];
  profile: AppState["profile"] | null;
} | null {
  try {
    const parsed = persistedSettingsSchema.safeParse(
      JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}"),
    );
    if (!parsed.success) return null;
    return { contacts: parsed.data.contacts ?? [], profile: parsed.data.profile ?? null };
  } catch {
    return null;
  }
}
export function loadSettings() {
  unsubscribeSettings?.unsubscribe();
  try {
    localStorage.removeItem("lifeline:reading-days:v1");
  } catch {
    /* storage may be blocked */
  }
  let writable = true;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = persistedSettingsSchema.safeParse(JSON.parse(raw));
      if (parsed.success) set(parsed.data);
      else {
        writable = false;
        set({ storageIssue: "invalid" });
      }
    }
  } catch {
    writable = false;
    set({ storageIssue: "blocked" });
  }
  let previous = "";
  unsubscribeSettings = appStore.subscribe((s) => {
    if (s.userId || !writable) return;
    const p: Persisted = {
      contacts: s.contacts,
      countryCode: s.countryCode,
      countdownSeconds: s.countdownSeconds,
      demoMode: s.demoMode,
      profile: s.profile,
      assistantLanguage: s.assistantLanguage,
      language: s.language,
      languageChosen: s.languageChosen,
      dispatchConsent: s.dispatchConsent,
      shareLocation: s.shareLocation,
      primaryContactId: s.primaryContactId,
      alarmSound: s.alarmSound,
      alarmVibration: s.alarmVibration,
      autoCallConsent: s.autoCallConsent,
      autoCallEnabled: s.autoCallEnabled,
      escalationSeconds: s.escalationSeconds,
      emergencyTestMode: s.emergencyTestMode,
    };
    const next = JSON.stringify(p);
    if (next === previous) return;
    try {
      localStorage.setItem(SETTINGS_KEY, next);
      previous = next;
    } catch {
      if (appStore.state.storageIssue !== "blocked") set({ storageIssue: "blocked" });
    }
  });
  return () => {
    unsubscribeSettings?.unsubscribe();
    unsubscribeSettings = null;
  };
}

/** Delete only this app's local records, never unrelated browser storage. */
export function deleteDeviceLocalData() {
  unsubscribeSettings?.unsubscribe();
  unsubscribeSettings = null;
  let failed = false;
  for (const key of [
    SETTINGS_KEY,
    "lifeline:reading-days:v1",
    "lifeline:locale",
    "lifeline:medical-term-bookmarks:v1",
    "lifeline:preparedness:v1",
  ]) {
    try {
      localStorage.removeItem(key);
    } catch {
      failed = true;
    }
  }
  set({
    contacts: [],
    profile: initial.profile,
    log: [],
    location: { status: "idle", fix: null, error: null },
    places: [],
    incident: null,
    shareLocation: false,
    dispatchConsent: false,
    demoMode: false,
    sos: null,
    primaryContactId: null,
    autoCallConsent: false,
    autoCallEnabled: false,
    emergencyTestMode: false,
    storageIssue: failed ? "blocked" : "none",
  });
  if (!failed) loadSettings();
  return !failed;
}

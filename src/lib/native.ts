/**
 * Thin, honest bridge to the native Android plugin.
 *
 * The web build has no native container, so every function resolves to a
 * capability report instead of pretending something happened. The Android app
 * ships `LifelineNativePlugin` (see `android/app/src/main/java/...`), which is
 * the only code allowed to place a call with ACTION_CALL, run the foreground
 * service or raise a full-screen notification.
 *
 * This module is intentionally dependency-free: Capacitor injects
 * `window.Capacitor` into the WebView, and the web bundle simply never sees it.
 */
export type NativePlatform = "android" | "ios" | "web";

export interface NativeCapabilities {
  native: boolean;
  platform: NativePlatform;
  /** ACTION_CALL with CALL_PHONE granted — the only silent dial path. */
  directCall: boolean;
  /** Foreground service with a persistent notification. */
  backgroundService: boolean;
  /** USE_FULL_SCREEN_INTENT granted by the OS. */
  fullScreenNotifications: boolean;
  /** POST_NOTIFICATIONS granted (Android 13+). */
  notifications: boolean;
  /** ACTION_CALL was accepted, but this is not proof the call connected. */
  callState: boolean;
  pluginVersion: string | null;
}

export type CallOutcome =
  | { ok: true; mode: "native"; detail: string }
  | { ok: false; mode: "native" | "web"; reason: string; code?: string };

export interface NativeSessionOptions {
  countdownSeconds: number;
  contacts: Array<{ id: string; name: string; phone: string }>;
  alarmSound: boolean;
  vibration: boolean;
  autoCall: boolean;
  includeLocation: boolean;
  testMode: boolean;
  /** Seconds before the service tries the next contact after a call ends. */
  escalationSeconds: number;
  /** Text shown on the ongoing notification. */
  title: string;
  body: string;
}

interface LifelineNativePlugin {
  getCapabilities(): Promise<Partial<NativeCapabilities>>;
  requestEmergencyPermissions(): Promise<{ call: boolean; notifications: boolean }>;
  startEmergencySession(options: NativeSessionOptions): Promise<{ running: boolean }>;
  stopEmergencySession(): Promise<{ running: boolean }>;
  setAlarmMuted(options: { muted: boolean }): Promise<void>;
  placeEmergencyCall(options: {
    phone: string;
    contactName: string;
    testMode: boolean;
  }): Promise<{ placed: boolean; code?: string; detail?: string }>;
  endEmergencyCall(): Promise<void>;
  getStatus(): Promise<{
    running: boolean;
    countdownEndsAt: number | null;
    callActive: boolean;
  }>;
  addListener(
    event: "sosEvent" | "callState",
    handler: (payload: Record<string, unknown>) => void,
  ): Promise<{ remove: () => void }> | { remove: () => void };
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
  Plugins?: Record<string, unknown>;
}

function capacitor(): CapacitorGlobal | null {
  if (typeof window === "undefined") return null;
  const c = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  return c && typeof c === "object" ? c : null;
}

export function nativePlatform(): NativePlatform {
  const c = capacitor();
  if (!c?.isNativePlatform?.()) return "web";
  const p = c.getPlatform?.();
  return p === "android" || p === "ios" ? p : "web";
}

export function nativePlugin(): LifelineNativePlugin | null {
  const c = capacitor();
  if (!c?.isNativePlatform?.()) return null;
  const plugin = c.Plugins?.LifelineNative as LifelineNativePlugin | undefined;
  return plugin && typeof plugin.getCapabilities === "function" ? plugin : null;
}

export const WEB_CAPABILITIES: NativeCapabilities = {
  native: false,
  platform: "web",
  directCall: false,
  backgroundService: false,
  fullScreenNotifications: false,
  notifications: false,
  callState: false,
  pluginVersion: null,
};

/**
 * Ask the native layer what it can actually do. The web answer is a fixed,
 * conservative report — never a guess based on the user agent.
 */
export async function getCapabilities(): Promise<NativeCapabilities> {
  const platform = nativePlatform();
  const plugin = nativePlugin();
  const webNotifications =
    typeof Notification !== "undefined" && Notification.permission === "granted";
  if (!plugin || platform !== "android") {
    return {
      ...WEB_CAPABILITIES,
      platform,
      notifications: webNotifications,
    };
  }
  try {
    const reported = await plugin.getCapabilities();
    return {
      ...WEB_CAPABILITIES,
      native: true,
      platform: "android",
      directCall: Boolean(reported.directCall),
      backgroundService: Boolean(reported.backgroundService),
      fullScreenNotifications: Boolean(reported.fullScreenNotifications),
      notifications: Boolean(reported.notifications),
      callState: Boolean(reported.callState),
      pluginVersion: typeof reported.pluginVersion === "string" ? reported.pluginVersion : null,
    };
  } catch {
    return { ...WEB_CAPABILITIES, platform: "android" };
  }
}

/** Request CALL_PHONE and POST_NOTIFICATIONS through the native plugin. */
export async function requestNativePermissions() {
  const plugin = nativePlugin();
  if (!plugin) {
    return { call: false, notifications: false, reason: "Not running in the Android app." };
  }
  try {
    const result = await plugin.requestEmergencyPermissions();
    return {
      call: Boolean(result.call),
      notifications: Boolean(result.notifications),
      reason: null,
    };
  } catch (error) {
    return {
      call: false,
      notifications: false,
      reason: error instanceof Error ? error.message : "Permission request failed.",
    };
  }
}

export async function startNativeSession(options: NativeSessionOptions) {
  const plugin = nativePlugin();
  if (!plugin) return { running: false, reason: "Native session unavailable in this browser." };
  try {
    const result = await plugin.startEmergencySession(options);
    return { running: Boolean(result.running), reason: null };
  } catch (error) {
    return {
      running: false,
      reason: error instanceof Error ? error.message : "The native session could not start.",
    };
  }
}

export async function stopNativeSession() {
  const plugin = nativePlugin();
  if (!plugin) return { running: false, reason: "Native session unavailable." };
  try {
    await plugin.stopEmergencySession();
    return { running: false, reason: null };
  } catch (error) {
    return {
      running: false,
      reason: error instanceof Error ? error.message : "The native session could not stop.",
    };
  }
}

export async function setNativeAlarmMuted(muted: boolean) {
  const plugin = nativePlugin();
  if (!plugin) return;
  try {
    await plugin.setAlarmMuted({ muted });
  } catch {
    /* the in-app siren already reflects the mute */
  }
}

/**
 * Place a call through the phone's own telephony stack.
 *
 * Android: ACTION_CALL when CALL_PHONE is granted, otherwise the plugin returns
 * a typed failure and the UI offers the dial button. Web: always a typed
 * failure — a browser cannot place a call, and we never claim otherwise.
 */
export async function placeEmergencyCall(input: {
  phone: string;
  contactName: string;
  testMode: boolean;
}): Promise<CallOutcome> {
  const plugin = nativePlugin();
  if (!plugin) {
    return {
      ok: false,
      mode: "web",
      code: "web-cannot-dial",
      reason:
        "A browser cannot place a call by itself. Use the call button, which opens your phone app.",
    };
  }
  if (input.testMode) {
    return {
      ok: false,
      mode: "native",
      code: "test-mode",
      reason: "Test mode is on: the call was simulated and not placed.",
    };
  }
  try {
    const result = await plugin.placeEmergencyCall(input);
    if (result.placed) {
      return {
        ok: true,
        mode: "native",
        detail: "The phone app accepted the call request. Connection is not guaranteed.",
      };
    }
    return {
      ok: false,
      mode: "native",
      code: result.code ?? "call-failed",
      reason: result.detail ?? "The phone could not start the call.",
    };
  } catch (error) {
    return {
      ok: false,
      mode: "native",
      code: "plugin-error",
      reason: error instanceof Error ? error.message : "The call request failed.",
    };
  }
}

export async function endNativeCall() {
  const plugin = nativePlugin();
  if (!plugin) return;
  try {
    await plugin.endEmergencyCall();
  } catch {
    /* the OS may refuse; the UI says the call state is unknown */
  }
}

export type NativeEvent = {
  type: "call-state" | "countdown-finished" | "session-stopped" | "unknown";
  state?: string;
  contactId?: string | null;
};

/** Subscribe to plugin events. Returns a no-op unsubscribe on the web. */
export function onNativeEvent(handler: (event: NativeEvent) => void) {
  const plugin = nativePlugin();
  if (!plugin) return () => {};
  const listeners: Array<{ remove: () => void }> = [];
  let cancelled = false;
  const attach = (
    event: "sosEvent" | "callState",
    map: (payload: Record<string, unknown>) => NativeEvent,
  ) => {
    try {
      const maybe = plugin.addListener(event, (payload) => handler(map(payload)));
      if (maybe && typeof (maybe as Promise<{ remove: () => void }>).then === "function") {
        void (maybe as Promise<{ remove: () => void }>).then((l) => {
          if (cancelled) l.remove();
          else listeners.push(l);
        });
      } else {
        listeners.push(maybe as { remove: () => void });
      }
    } catch {
      /* an older plugin build may not emit events */
    }
  };
  attach("callState", (p) => ({
    type: "call-state",
    state: typeof p.state === "string" ? p.state : undefined,
    contactId: typeof p.contactId === "string" ? p.contactId : null,
  }));
  attach("sosEvent", (p) => ({
    type:
      p.type === "countdown-finished"
        ? "countdown-finished"
        : p.type === "session-stopped"
          ? "session-stopped"
          : "unknown",
  }));
  return () => {
    cancelled = true;
    for (const l of listeners) {
      try {
        l.remove();
      } catch {
        /* already gone */
      }
    }
  };
}

/** True when the current page is running inside the Android container. */
export const isNativeAndroid = () => nativePlatform() === "android" && nativePlugin() !== null;

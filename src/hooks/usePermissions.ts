import { useEffect, useState } from "react";

export type PermissionValue = "granted" | "denied" | "prompt" | "unsupported";

export interface PermissionSnapshot {
  location: PermissionValue;
  notifications: PermissionValue;
}

const initial: PermissionSnapshot = { location: "unsupported", notifications: "unsupported" };

/**
 * Real browser permission state. `unsupported` means the API is absent — it is
 * never upgraded to "granted" just because a feature would be convenient.
 */
export function usePermissions() {
  const [state, setState] = useState<PermissionSnapshot>(initial);

  useEffect(() => {
    let active = true;
    const notifications: PermissionValue =
      typeof Notification === "undefined"
        ? "unsupported"
        : Notification.permission === "granted"
          ? "granted"
          : Notification.permission === "denied"
            ? "denied"
            : "prompt";

    const read = async () => {
      let location: PermissionValue = "unsupported";
      try {
        if (typeof navigator !== "undefined" && navigator.permissions?.query) {
          const status = await navigator.permissions.query({
            name: "geolocation" as PermissionName,
          });
          location = status.state;
          status.onchange = () => {
            if (active) setState((s) => ({ ...s, location: status.state }));
          };
        }
      } catch {
        location = "unsupported";
      }
      if (active) setState({ location, notifications });
    };
    void read();
    return () => {
      active = false;
    };
  }, []);

  return state;
}

/** Ask for notification permission. Resolves with the browser's real answer. */
export async function requestNotifications(): Promise<PermissionValue> {
  if (typeof Notification === "undefined") return "unsupported";
  try {
    const result = await Notification.requestPermission();
    return result === "granted" || result === "denied" ? result : "prompt";
  } catch {
    return "denied";
  }
}

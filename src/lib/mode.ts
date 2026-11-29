export type AppMode = "choose" | "learn" | "emergency";

/**
 * The routes that render the high-contrast emergency experience.
 *
 * The care schedule is deliberately absent: it is opened from the account page
 * and the field guide, so it belongs to the learning experience even though it
 * deals with care planning. `/` is the mode chooser and has no navigation.
 */
const EMERGENCY_PREFIXES = ["/emergency", "/monitor", "/contacts", "/alerts", "/settings"];

/** Which experience a path belongs to. Prefix matching stops at a `/` boundary. */
export function modeForPath(pathname: string): AppMode {
  if (pathname === "/" || pathname === "") return "choose";
  return EMERGENCY_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))
    ? "emergency"
    : "learn";
}

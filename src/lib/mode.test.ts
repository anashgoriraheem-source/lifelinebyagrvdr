import { describe, expect, it } from "vitest";
import { modeForPath } from "./mode";

describe("modeForPath", () => {
  it("treats the root as the mode chooser", () => {
    expect(modeForPath("/")).toBe("choose");
    expect(modeForPath("")).toBe("choose");
  });

  it("routes the emergency surfaces to the emergency experience", () => {
    for (const path of ["/emergency", "/monitor", "/contacts", "/alerts", "/settings"]) {
      expect(modeForPath(path)).toBe("emergency");
    }
    expect(modeForPath("/emergency/session")).toBe("emergency");
  });

  it("routes the learning surfaces to the learning experience", () => {
    for (const path of ["/learn", "/guide", "/assistant", "/practice", "/account", "/schedule"]) {
      expect(modeForPath(path)).toBe("learn");
    }
  });

  it("matches whole path segments, not string prefixes", () => {
    expect(modeForPath("/emergency-room")).toBe("learn");
    expect(modeForPath("/settings-guide")).toBe("learn");
  });
});

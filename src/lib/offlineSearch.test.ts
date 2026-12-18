import { describe, expect, it } from "vitest";
import {
  OFFLINE_GUIDE_COUNT,
  OFFLINE_PREPAREDNESS_COUNT,
  searchOfflineContent,
} from "./offlineSearch";

describe("offline public search", () => {
  it("indexes the public guides and preparedness topics", () => {
    expect(OFFLINE_GUIDE_COUNT).toBeGreaterThanOrEqual(18);
    expect(OFFLINE_PREPAREDNESS_COUNT).toBeGreaterThanOrEqual(5);
    expect(searchOfflineContent("").blank).toBe(true);
    expect(searchOfflineContent("   ").guides).toEqual([]);
  });

  it("finds first-aid guidance by keyword and step text", () => {
    const cpr = searchOfflineContent("cpr");
    expect(cpr.guides.some((guide) => guide.id === "cpr")).toBe(true);
    const bleeding = searchOfflineContent("bleeding");
    expect(bleeding.guides.some((guide) => guide.id === "bleeding")).toBe(true);
  });

  it("finds preparedness topics without network access", () => {
    const flood = searchOfflineContent("flood");
    expect(flood.preparedness.some((topic) => topic.id === "flood")).toBe(true);
    expect(flood.guides.length).toBeGreaterThanOrEqual(0);
  });

  it("returns nothing for unknown wording rather than a guess", () => {
    const result = searchOfflineContent("qwertyzzzz");
    expect(result.blank).toBe(false);
    expect(result.guides).toEqual([]);
    expect(result.preparedness).toEqual([]);
  });

  it("matches multiple words in any order across a guide", () => {
    const result = searchOfflineContent("choking back blows");
    expect(result.guides.some((guide) => guide.id === "choking")).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import {
  DIRECTORY_CATEGORIES,
  DIRECTORY_LAST_REVIEWED,
  DIRECTORY_VERSION,
  EMERGENCY_DIRECTORY,
  LOCAL_RESOURCE_GAPS,
} from "@/data/emergencyDirectory";
import {
  MAX_FAVOURITES,
  addRecentId,
  dialHref,
  haryanaEntries,
  parseStoredIds,
  rankDirectory,
  recommendedHelplines,
  toggleId,
} from "./emergencyDirectory";
import { classifyEmergency } from "./triage";

const ids = new Set(EMERGENCY_DIRECTORY.map((entry) => entry.id));

describe("Saath verified directory", () => {
  it("publishes a version and a review date", () => {
    expect(DIRECTORY_VERSION).toMatch(/^\d{4}\.\d{2}\.\d+$/);
    expect(DIRECTORY_LAST_REVIEWED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("has unique ids, a valid number, category and source for every entry", () => {
    expect(new Set(EMERGENCY_DIRECTORY.map((entry) => entry.id)).size).toBe(
      EMERGENCY_DIRECTORY.length,
    );
    const categories = new Set(DIRECTORY_CATEGORIES.map((category) => category.id));
    for (const entry of EMERGENCY_DIRECTORY) {
      expect(categories.has(entry.category)).toBe(true);
      expect(entry.dial).toMatch(/^\+?\d{3,12}$/);
      expect(entry.number.replace(/[^\d]/g, "").endsWith(entry.dial.replace(/^\+/, ""))).toBe(true);
      expect(entry.source.url.startsWith("https://")).toBe(true);
      expect(entry.lastVerified === null || /^\d{4}-\d{2}-\d{2}$/.test(entry.lastVerified)).toBe(
        true,
      );
      expect(entry.searchTerms.length).toBeGreaterThan(2);
      expect(entry.description.en.length).toBeGreaterThan(20);
      expect(entry.description.hi.length).toBeGreaterThan(10);
    }
  });

  it("marks a number as verified only when a check date exists", () => {
    for (const entry of EMERGENCY_DIRECTORY) {
      if (entry.verification === "official") expect(entry.lastVerified).not.toBeNull();
      if (entry.verification === "owner-supplied") expect(entry.lastVerified).toBeNull();
    }
  });

  it("seeds every number the owner listed", () => {
    const expected = [
      "112",
      "108",
      "102",
      "100",
      "101",
      "1073",
      "1033",
      "1070",
      "1077",
      "1091",
      "181",
      "1098",
      "14416",
      "1800-891-4416",
      "1906",
      "1930",
    ];
    for (const number of expected) {
      expect(
        EMERGENCY_DIRECTORY.some((entry) => entry.number === number),
        `missing ${number}`,
      ).toBe(true);
    }
  });

  it("keeps 748 and 102 as different services", () => {
    const emergency = EMERGENCY_DIRECTORY.find((entry) => entry.id === "ambulance-108");
    const transport = EMERGENCY_DIRECTORY.find((entry) => entry.id === "ambulance-102");
    expect(emergency?.description.en).toMatch(/critical care|trauma|accident/i);
    expect(transport?.description.en).toMatch(/patient transport|pregnant|newborn/i);
    expect(emergency?.description.en).not.toBe(transport?.description.en);
  });

  it("identifies 112 as the unified emergency number and puts it first", () => {
    const first = rankDirectory(EMERGENCY_DIRECTORY, {})[0];
    expect(first.id).toBe("erss-112");
    expect(first.emergency).toBe(true);
    expect(first.description.en).toMatch(/single emergency number/i);
  });

  it("shows Haryana-scoped entries only in the Haryana view", () => {
    const haryana = rankDirectory(EMERGENCY_DIRECTORY, { state: "Haryana" });
    const allIndia = rankDirectory(EMERGENCY_DIRECTORY, {});
    expect(haryana.some((entry) => entry.id === "women-1091")).toBe(true);
    expect(allIndia.some((entry) => entry.id === "women-1091")).toBe(false);
    expect(haryanaEntries().map((entry) => entry.number)).toEqual(
      expect.arrayContaining(["112", "108", "102", "101", "1091", "1098", "1073", "1033"]),
    );
  });

  it("does not list unverified hospitals or private ambulances", () => {
    expect(
      EMERGENCY_DIRECTORY.some(
        (entry) =>
          /hospital/i.test(entry.name.en) || /private ambulance/i.test(entry.name.en),
      ),
    ).toBe(false);
    expect(LOCAL_RESOURCE_GAPS.length).toBeGreaterThan(1);
  });

  it("filters by category", () => {
    const mental = rankDirectory(EMERGENCY_DIRECTORY, { category: "mental-health" });
    expect(mental.map((entry) => entry.id)).toEqual(
      expect.arrayContaining(["telemanas-14416", "telemanas-1800"]),
    );
    expect(mental.every((entry) => entry.category === "mental-health")).toBe(true);
  });

  it("ranks an ambulance request to 108 and a mental-health request to Tele-MANAS", () => {
    expect(rankDirectory(EMERGENCY_DIRECTORY, { query: "I need an ambulance" })[0].id).toBe(
      "ambulance-108",
    );
    expect(
      rankDirectory(EMERGENCY_DIRECTORY, { query: "mujhe mental health support chahiye" })[0].id,
    ).toMatch(/^telemanas-/);
    expect(rankDirectory(EMERGENCY_DIRECTORY, { query: "gas leak in my house" })[0].id).toBe(
      "lpg-1906",
    );
    expect(rankDirectory(EMERGENCY_DIRECTORY, { query: "UPI fraud paise kat gaye" })[0].id).toBe(
      "cyber-1930",
    );
    expect(rankDirectory(EMERGENCY_DIRECTORY, { query: "highway pe gaadi band hai" })[0].id).toBe(
      "highway-1033",
    );
    expect(rankDirectory(EMERGENCY_DIRECTORY, { query: "मेरी माँ को सांस नहीं आ रही है" })[0].id).toBe(
      "erss-112",
    );
  });

  it("returns nothing for text that does not match a service", () => {
    expect(rankDirectory(EMERGENCY_DIRECTORY, { query: "what is a fracture and a sprain" })).toEqual(
      [],
    );
  });

  it("maps a deterministic triage result to verified numbers, never to a model guess", () => {
    expect(recommendedHelplines(classifyEmergency("he is not breathing")).map((e) => e.number)).toEqual(
      expect.arrayContaining(["112", "108"]),
    );
    expect(
      recommendedHelplines(classifyEmergency("I need mental health support"), "I need mental health support").map(
        (e) => e.number,
      ),
    ).toContain("14416");
    expect(
      recommendedHelplines(classifyEmergency("I need an ambulance"), "I need an ambulance").map(
        (e) => e.number,
      ),
    ).toContain("108");
    expect(
      recommendedHelplines(classifyEmergency("someone swallowed poison"), "someone swallowed poison").map(
        (e) => e.number,
      ),
    ).toContain("1800-116-117");
    expect(recommendedHelplines(classifyEmergency("how do I stretch my back"))).toEqual([]);
    for (const entry of recommendedHelplines(classifyEmergency("severe bleeding"))) {
      expect(ids.has(entry.id)).toBe(true);
    }
  });

  it("builds a telephone link from published digits only", () => {
    const poison = EMERGENCY_DIRECTORY.find((entry) => entry.id === "poison-1800");
    expect(poison && dialHref(poison)).toBe("tel:1800116117");
  });

  it("parses favourites and recents defensively", () => {
    expect(parseStoredIds(null, ids, MAX_FAVOURITES)).toEqual([]);
    expect(parseStoredIds("{not json", ids, MAX_FAVOURITES)).toEqual([]);
    expect(parseStoredIds('["erss-112", 5, "nope", "erss-112", "ambulance-108"]', ids, 2)).toEqual(
      ["erss-112", "ambulance-108"],
    );
    expect(toggleId([], "erss-112")).toEqual(["erss-112"]);
    expect(toggleId(["erss-112"], "erss-112")).toEqual([]);
    expect(addRecentId(["a", "b"], "a")).toEqual(["a", "b"]);
  });
});

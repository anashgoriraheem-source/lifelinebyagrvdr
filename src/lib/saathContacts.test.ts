import { describe, expect, it } from "vitest";
import {
  SAATH_INTENT_LABELS,
  detectSaathIntent,
  detectState,
  formatVerifiedDate,
  numbersForSpeech,
  resolveSaathContacts,
  saathNumberDigits,
  speakableNumber,
  toSaathContact,
} from "./saathContacts";
import { inventsPhoneNumber, unacceptableModelAnswer } from "./knowledge";
import {
  EMERGENCY_DIRECTORY,
  type DirectoryCategoryId,
  type DirectoryEntry,
} from "@/data/emergencyDirectory";

/**
 * The 24 required behaviours, plus the guards that keep a number honest.
 *
 * Nothing here asserts a made-up number: every expected number is read from the
 * real directory record, so editing `src/data/emergencyDirectory.ts` changes the
 * expectation too. That is the point of the integration.
 */
const entry = (id: string) => {
  const found = EMERGENCY_DIRECTORY.find((row) => row.id === id);
  if (!found) throw new Error(`directory no longer has ${id}`);
  return found;
};

const numbersOf = (ids: string[]) => ids.map((id) => entry(id).dial);

const fake = (over: Partial<DirectoryEntry> & { id: string }): DirectoryEntry => ({
  id: over.id,
  number: over.number ?? "9999",
  dial: over.dial ?? over.number ?? "9999",
  name: over.name ?? { en: `Service ${over.id}`, hi: `सेवा ${over.id}` },
  category: (over.category ?? "medical") as DirectoryCategoryId,
  description: over.description ?? { en: "Test record.", hi: "परीक्षण रिकॉर्ड।" },
  coverage: over.coverage ?? { en: "All India", hi: "पूरे भारत" },
  hours: over.hours ?? { en: "24 hours, every day", hi: "24 घंटे, हर दिन" },
  source: over.source ?? { name: "Test source", url: "https://example.gov.in/" },
  lastVerified: over.lastVerified ?? "2026-12-06",
  verification: over.verification ?? "official",
  emergency: over.emergency ?? true,
  states: over.states,
  searchTerms: over.searchTerms ?? [],
  note: over.note,
});

const resolve = (text: string, extra: Partial<Parameters<typeof resolveSaathContacts>[0]> = {}) =>
  resolveSaathContacts({ text, ...extra });

describe("Saath intent recognition", () => {
  it("1. maps an English ambulance request to the real 108 record", () => {
    const result = resolve("I need an ambulance right now");
    expect(result.intent.id).toBe("ambulance");
    expect(result.contacts.map((c) => c.id)).toContain("ambulance-108");
    expect(result.primary?.number).toBe(entry("erss-112").number);
  });

  it("2. maps a Hindi ambulance request", () => {
    const intent = detectSaathIntent("मुझे एम्बुलेंस चाहिए");
    expect(intent.id).toBe("ambulance");
    expect(intent.serviceIds).toContain("ambulance-108");
  });

  it("3. maps Hinglish requests without a translator", () => {
    expect(detectSaathIntent("police ko call karna hai").id).toBe("police");
    expect(detectSaathIntent("gaadi takkar ho gayi").id).toBe("accident");
    expect(detectSaathIntent("gas ki smell aa rahi hai").id).toBe("gas");
  });

  it("4. maps a fire to the fire service", () => {
    expect(detectSaathIntent("there is a fire in my building").serviceIds).toContain("fire-101");
  });

  it("5. maps a road accident to the accident numbers", () => {
    const result = resolve("bike accident on the road, he is bleeding");
    expect(result.intent.id).toBe("accident");
    const shown = result.contacts.map((c) => c.id);
    expect(shown[0]).toBe("erss-112");
  });

  it("6. maps poisoning to the poison information lines", () => {
    const intent = detectSaathIntent("my friend swallowed poison");
    expect(intent.id).toBe("poison");
    expect(intent.serviceIds).toEqual(expect.arrayContaining(["poison-1800", "poison-011"]));
  });

  it("7. maps a gas leak to the LPG emergency line", () => {
    expect(detectSaathIntent("LPG cylinder leak in the kitchen").serviceIds).toContain("lpg-1906");
  });

  it("8. maps a cyber fraud to 1930 and theft to the police", () => {
    expect(detectSaathIntent("someone did a UPI fraud on me").serviceIds).toContain("cyber-1930");
    expect(detectSaathIntent("my phone was stolen").serviceIds).toContain("police-100");
  });

  it("9. maps a Hindi women's helpline request", () => {
    expect(detectSaathIntent("महिला हेल्पलाइन का नंबर दीजिए").serviceIds).toContain("women-181");
  });

  it("10. maps a missing child to 1098", () => {
    expect(detectSaathIntent("my child is missing").serviceIds).toContain("child-1098");
  });

  it("11. maps a disaster to the disaster lines", () => {
    expect(detectSaathIntent("flood in our village").id).toBe("disaster");
  });

  it("12. maps a suicide risk to crisis support, with 112 first", () => {
    const result = resolve("I want to kill myself");
    expect(result.contacts[0].id).toBe("erss-112");
    expect(result.contacts.map((c) => c.id)).toContain("telemanas-14416");
  });

  it("13. maps ordinary mental-health distress to counselling, not 112 alone", () => {
    const intent = detectSaathIntent("I need mental health counselling");
    expect(intent.id).toBe("mental-support");
    expect(intent.serviceIds[0]).toBe("telemanas-14416");
  });

  it("14. maps railway trouble to the railway helpline", () => {
    expect(detectSaathIntent("theft on the train").serviceIds).toContain("railway-139");
  });

  it("15. maps a highway breakdown to 1033", () => {
    expect(detectSaathIntent("car breakdown on the national highway").serviceIds).toContain(
      "highway-1033",
    );
  });

  it("16. never invents a district hospital or blood bank number", () => {
    const result = resolve("I need a blood bank in my district");
    expect(result.directoryAvailable).toBe(true);
    // Only the health information line exists, and the copy says it is not a
    // blood bank.
    expect(result.contacts.every((c) => c.id === "health-104" || c.id === "erss-112")).toBe(true);
    const hospital = resolve("which hospital is near me");
    expect(hospital.intent.id).toBe("none");
    expect(hospital.contacts).toHaveLength(0);
  });

  it("17. asks one short question when only a number is requested", () => {
    const result = resolve("give me a number");
    expect(result.intent.ambiguous).toBe(true);
    expect(result.clarification).toBeTruthy();
    expect(result.contacts.map((c) => c.id)).toEqual(["erss-112"]);
    // The question is in the answer the person reads, not only in a field.
    expect(result.text).toContain(result.clarification!);
    expect(result.text).toContain(result.contacts[0].number);
    expect(result.text).toContain(result.contacts[0].name.en);
  });

  it("18. does not ask when an emergency is described", () => {
    const result = resolve("emergency help please", { triageLevel: 2 });
    expect(result.clarification).toBeNull();
    expect(result.contacts[0].id).toBe("erss-112");
  });

  it("19. includes the Haryana-scoped line when Haryana is named", () => {
    const result = resolve("women helpline in Haryana", { limit: 3 });
    const ids = result.contacts.map((c) => c.id);
    expect(ids).toContain("women-1091");
    expect(result.contacts.find((c) => c.id === "women-1091")?.scope).toBe("state");
    expect(result.contacts.find((c) => c.id === "women-1091")?.states).toContain("Haryana");
    // The default two-card offer still prefers the location-matched record over
    // the national one, without displacing 112.
    const tight = resolve("women helpline in Haryana");
    expect(tight.contacts.map((c) => c.id)).toEqual(["erss-112", "women-1091"]);
  });

  it("20. drops the state-scoped line outside its state", () => {
    const result = resolve("women helpline in Bihar", { limit: 3 });
    expect(result.contacts.map((c) => c.id)).not.toContain("women-1091");
    expect(result.contacts.map((c) => c.id)).toContain("women-181");
  });

  it("21. never invents a number when the named record is absent", () => {
    const trimmed = EMERGENCY_DIRECTORY.filter((row) => row.id !== "ambulance-108");
    const result = resolve("I need an ambulance", { entries: trimmed, limit: 3 });
    expect(result.contacts.map((c) => c.number)).not.toContain("108");
    // It falls back to the directory's own 112 record, never a guess.
    expect(result.contacts[0].id).toBe("erss-112");
    for (const contact of result.contacts) {
      expect(trimmed.map((row) => row.dial)).toContain(contact.dial);
    }
  });

  it("22. removes duplicates by id and by dialled digits", () => {
    const duplicated = [
      ...EMERGENCY_DIRECTORY,
      fake({ id: "ambulance-108-copy", number: "108", dial: "108", category: "medical" }),
    ];
    const result = resolve("ambulance", { entries: duplicated, limit: 3 });
    const dials = result.contacts.map((c) => c.dial);
    expect(new Set(dials).size).toBe(dials.length);
  });

  it("23. shows an unverified record but never first and never labelled verified", () => {
    const result = resolve("railway help", { limit: 3 });
    const railway = result.contacts.find((c) => c.id === "railway-139");
    expect(railway).toBeTruthy();
    expect(railway?.verified).toBe(false);
    expect(railway?.verification).toBe("owner-supplied");
    expect(result.contacts[0].id).toBe("erss-112");
    expect(result.contacts[0].verified).toBe(true);
  });

  it("24. reports an inaccessible directory instead of guessing", () => {
    const result = resolve("ambulance", { entries: [] });
    expect(result.directoryAvailable).toBe(false);
    expect(result.contacts).toHaveLength(0);
    expect(result.text).toMatch(/could not read the Saath contact directory/i);
    expect(result.text).toContain("112");
  });
});

describe("Saath records stay the only source of numbers", () => {
  it("builds a tel: link from the published digits only", () => {
    for (const row of EMERGENCY_DIRECTORY) {
      const contact = toSaathContact(row);
      expect(contact.telHref).toMatch(/^tel:[0-9+]+$/);
      expect(contact.telHref.slice(4)).toBe(row.dial.replace(/[^\d+]/g, ""));
    }
  });

  it("reflects an edited directory without a code change", () => {
    const edited = EMERGENCY_DIRECTORY.map((row) =>
      row.id === "ambulance-108" ? { ...row, number: "1080", dial: "1080" } : row,
    );
    const result = resolve("ambulance", { entries: edited });
    expect(result.contacts.map((c) => c.number)).toContain("1080");
    expect(result.text).toContain("1080");
  });

  it("rejects a model answer that invents a number", () => {
    const digits = saathNumberDigits();
    expect(inventsPhoneNumber("Call the ambulance on 108.", digits)).toBe(false);
    expect(inventsPhoneNumber("Call 1 8 0 0 1 1 6 1 1 7 now.", digits)).toBe(false);
    expect(inventsPhoneNumber("I checked 2026 guidance for you.", digits)).toBe(false);
    expect(inventsPhoneNumber("Call the ambulance on 1 0 8 9 immediately.", digits)).toBe(true);
    expect(
      unacceptableModelAnswer("Call this private ambulance on 9876543210 and they will come.", undefined, digits),
    ).toBe(true);
  });

  it("rejects a shortened or recombined published number", () => {
    const digits = saathNumberDigits();
    expect(inventsPhoneNumber("Call the women's helpline on 1811.", digits)).toBe(true);
    expect(inventsPhoneNumber("Call the cyber helpline on 19301.", digits)).toBe(true);
  });

  it("does not treat a clinical count as a phone number", () => {
    const digits = saathNumberDigits();
    const cpr =
      "Call 112 and start CPR: 100-120 compressions per minute, 30 compressions then 2 breaths.";
    expect(inventsPhoneNumber(cpr, digits)).toBe(false);
    expect(unacceptableModelAnswer(cpr, undefined, digits)).toBe(false);
    expect(inventsPhoneNumber("Keep them warm at 38 degrees and wait 20 minutes.", digits)).toBe(
      false,
    );
  });

  it("reads a number digit by digit, grouped as published", () => {
    expect(speakableNumber("1800-116-117")).toBe("1 8 0 0, 1 1 6, 1 1 7");
    expect(speakableNumber("112")).toBe("1 1 2");
  });

  it("speech-only transform leaves the rest of the sentence untouched", () => {
    const text = "Saath's verified ambulance is Emergency ambulance (108). Call 112 in danger.";
    expect(numbersForSpeech(text)).toBe(
      "Saath's verified ambulance is Emergency ambulance (1 0 8). Call 1 1 2 in danger.",
    );
    expect(numbersForSpeech("Keep them still for 3 minutes.")).toBe("Keep them still for 3 minutes.");
  });

  it("formats the check date as a date, not a code", () => {
    expect(formatVerifiedDate("2026-12-06")).toBe("6 Dec 2026");
    expect(formatVerifiedDate(null)).toBeNull();
  });
});

describe("guards against false routing", () => {
  it("does not send a heart or asthma attack to the police", () => {
    const heart = resolve("my father is having a heart attack", { triageLevel: 3 });
    expect(heart.intent.id).not.toBe("police");
    expect(heart.contacts[0].id).toBe("erss-112");
    const asthma = resolve("she is having an asthma attack", { triageLevel: 2 });
    expect(asthma.intent.id).not.toBe("police");
  });

  it("does not send a bleeding woman to a women's helpline", () => {
    const result = resolve("the woman is bleeding badly", { triageLevel: 3 });
    expect(result.intent.id).not.toBe("women");
    expect(result.contacts.map((c) => c.id)).toContain("ambulance-108");
  });

  it("does not send a child with fever to child protection", () => {
    const result = resolve("my child has a fever", { triageLevel: 1 });
    expect(result.intent.id).not.toBe("child");
  });

  it("does not read an oxygen cylinder as an LPG leak", () => {
    const result = resolve("the oxygen cylinder is empty", { triageLevel: 2 });
    expect(result.intent.id).not.toBe("gas");
  });

  it("only detects a state from a whole word", () => {
    expect(detectState("women helpline in Haryana")).toBe("Haryana");
    expect(detectState("महिला हेल्पलाइन हरियाणा")).toBe("Haryana");
    expect(detectState("my goalkeeper friend needs help")).toBeNull();
  });

  it("keeps 112 first for every time-critical intent", () => {
    for (const text of [
      "fire",
      "gas leak",
      "road accident",
      "someone took poison",
      "I want to kill myself",
      "my child is missing",
      "flood",
      "police help",
    ]) {
      const result = resolve(text);
      expect(result.contacts[0]?.id, text).toBe("erss-112");
    }
  });
});

describe("the labels used by the assistant", () => {
  it("has an English and Hindi label for every category", () => {
    for (const row of EMERGENCY_DIRECTORY) {
      const contact = toSaathContact(row);
      expect(contact.categoryLabel.en.length).toBeGreaterThan(0);
      expect(contact.categoryLabel.hi.length).toBeGreaterThan(0);
    }
    expect(Object.keys(SAATH_INTENT_LABELS).length).toBeGreaterThan(0);
    expect(numbersOf(["erss-112"])).toEqual(["112"]);
  });
});
